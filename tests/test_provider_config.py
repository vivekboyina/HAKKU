import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from test_api import TestProvider, serve
from config import load_env
import provider

ROOT = Path(__file__).resolve().parents[1]
class ProviderConfigTests(unittest.TestCase):
    def test_dotenv_windows_and_empty_shell(self):
        with tempfile.TemporaryDirectory() as temp, patch.dict(os.environ, {"AI_API_KEY":"", "AI_MODEL":"shell-model"}):
            f = Path(temp)/".env"
            f.write_bytes(b'\xef\xbb\xbfAI_API_KEY="test-only" # local value\r\nAI_MODEL=file-model\r\n')
            self.assertTrue(load_env(f))
            self.assertEqual(os.environ["AI_API_KEY"],"test-only")
            self.assertEqual(provider.model_name(),"shell-model")

    def test_missing_key_stops_before_network(self):
        with patch.dict(os.environ, {"AI_API_KEY":"","GROQ_API_KEY":""}), patch.object(provider.request,"urlopen") as call:
            with self.assertRaises(provider.Problem) as exc:
                provider.answer([{"role":"user","content":"Hello"}],"en",None)
            self.assertEqual(exc.exception.code,"missing_key")
            call.assert_not_called()

    def test_groq_default_request(self):
        settings = {"AI_API_KEY":"test-only","GROQ_API_KEY":"","AI_MODEL":"","GROQ_CHAT_MODEL":"","AI_BASE_URL":"","GROQ_BASE_URL":""}
        import io
        body = json.dumps({"choices":[{"message":{"content":"Fixture text"}}]}).encode()
        with patch.dict(os.environ, settings), patch.object(provider.request,"urlopen",return_value=io.BytesIO(body)) as call:
            self.assertEqual(provider.answer([{"role":"user","content":"Hello"}],"en",None),"Fixture text")
            req = call.call_args.args[0]
            self.assertEqual(req.full_url,"https://api.groq.com/openai/v1/chat/completions")
            self.assertEqual(req.get_header("Authorization"),"Bearer test-only")
            payload=json.loads(req.data)
            self.assertEqual(payload["model"],"openai/gpt-oss-120b")
            self.assertIn("max_completion_tokens",payload)
            self.assertEqual(payload["reasoning_effort"],"low")

    def test_generation_check_success_and_failure(self):
        with serve(TestProvider) as url:
            env = dict(os.environ,AI_BASE_URL=url, AI_API_KEY="test-only", no_proxy="127.0.0.1")
            for status, expected in [(200, "Model reply: Test transport."),(401,"invalid_key"),(404,"model_endpoint"),(429,"rate_limit")]:
                TestProvider.status = status
                result = subprocess.run([sys.executable, str(ROOT/"backend/server.py"),"--check-ai"],env=env,
                                        capture_output=True,text=True,timeout=6)
                self.assertEqual(result.returncode, 0 if status==200 else 1)
                self.assertIn(expected,result.stdout+result.stderr)
                self.assertNotIn("test-only",result.stdout+result.stderr)
            TestProvider.status = 200

    def test_named_groq_credential_beats_generic_key_at_groq_only(self):
        env = {"AI_BASE_URL":provider.DEFAULT_BASE,"GROQ_BASE_URL":"","GROQ_API_KEY":"groq-fixture","AI_API_KEY":"generic-fixture"}
        with patch.dict(os.environ,env):
            self.assertEqual(provider.connection("/chat/completions")[1],"groq-fixture")
            with patch.dict(os.environ,{"AI_BASE_URL":"https://example.org/v1"}):
                self.assertEqual(provider.connection("/chat/completions")[1],"generic-fixture")
