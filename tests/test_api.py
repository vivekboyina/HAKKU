"""Run from the project root: python -m unittest discover -s tests -v"""
import json
import os
import sys
import time
import threading
import unittest
import uuid
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch
from urllib import request, error
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import server
import provider
from conversations import Store

class TestProvider(BaseHTTPRequestHandler):
    calls = []
    delay = 0
    authorization = None
    status = 200
    def do_POST(self):
        payload = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        type(self).authorization = self.headers.get("Authorization")
        time.sleep(self.delay)
        type(self).calls.append((self.path,payload))
        self.send_response(self.status)
        self.end_headers()
        messages = payload["messages"]
        content = "Test transport. Received " + str(len(messages)) + " messages."
        self.wfile.write(json.dumps({"choices":[{"message":{"content":content}}]}).encode())
    def log_message(self,*args):
        pass

@contextmanager
def serve(handler):
    http = ThreadingHTTPServer(("127.0.0.1",0),handler)
    thread = threading.Thread(target=http.serve_forever,daemon=True)
    thread.start()
    try:
        yield "http://127.0.0.1:"+str(http.server_port)
    finally:
        http.shutdown()
        http.server_close()
        thread.join()

class ApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.provider = serve(TestProvider)
        endpoint = cls.provider.__enter__()
        cls.env = patch.dict(os.environ, {"AI_BASE_URL":endpoint, "AI_API_KEY":"test-only", "no_proxy":"127.0.0.1"})
        cls.env.start()
        cls.api = serve(server.Handler)
        cls.url = cls.api.__enter__()
    @classmethod
    def tearDownClass(cls):
        cls.api.__exit__(None,None,None)
        cls.provider.__exit__(None,None,None)
        cls.env.stop()
    def req(self, method, path, data=None):
        body = json.dumps(data).encode() if data is not None else None
        req = request.Request(self.url+path,body,method=method,headers={"Content-Type":"application/json"})
        try:
            res = request.urlopen(req,timeout=4)
        except error.HTTPError as exc:
            res = exc
        with res:
            return res.status, json.load(res)
    def setUp(self):
        TestProvider.status=200
        TestProvider.calls.clear()
        self.chat="/api/conversations/"+self.req("POST","/api/conversations",{})[1]["id"]
    def message(self,text,**kwargs):
        return self.req("POST",self.chat+"/messages",dict({"text":text,"language":"en","requestId":str(uuid.uuid4())},**kwargs))
    def test_context_and_language(self):
        for q in ["An art gallery misplaced my painting.", "They have a signed receipt. Draft an email.", "Now explain my rental deposit options."]:
            self.assertEqual(self.message(q,language="tanglish",stage="after")[0],200)
        path,body=TestProvider.calls[-1]
        self.assertEqual(path,"/chat/completions")
        self.assertEqual([m["role"] for m in body["messages"]],["system","user","assistant","user","assistant","user"])
        self.assertIn("painting",body["messages"][1]["content"])
        self.assertIn("Telugu-English",body["messages"][0]["content"])
        self.assertEqual(len(self.req("GET",self.chat)[1]["messages"]),6)
    def test_legal_reference_repair_http(self):
        bad = {"choices":[{"message":{"content":"Use CrPC Section 151."}}]}
        good = {"choices":[{"message":{"content":"Injury can matter [K:hurt]."}}]}
        with patch.object(provider,"post",side_effect=[bad,good]) as post:
            status,data = self.message("A person beat me without my mistake what action can i take on him legally")
            self.assertEqual(status,200)
            self.assertEqual(data["messages"][-1]["sources"][0]["id"],"hurt")
            self.assertNotIn("CrPC",data["messages"][-1]["content"])
            self.assertEqual(post.call_count,2)
        with patch.object(provider,"post",return_value=bad) as post:
            status,data = self.message("What if the same attacker threatens me again?")
            self.assertEqual(status,200)
            self.assertIn("limited safety guide from the app",data["messages"][-1]["content"])
            self.assertEqual(post.call_count,2)

    def test_validation(self):
        for q in ["","   ","x"*4001,5,None]:
            self.assertEqual(self.message(q)[0],400)
        self.assertEqual(self.message("Hello",language="bad")[0],400)
        self.assertEqual(self.message("Hello",requestId="oops")[0],400)
        self.assertEqual(self.req("POST","/api/conversations",[])[0],400)
        self.assertFalse(TestProvider.calls)
    def test_idempotence_and_isolation(self):
        rid = str(uuid.uuid4())
        for _ in range(2):
            self.assertEqual(len(self.message("What can a tenant do?",requestId=rid)[1]["messages"]),2)
        self.assertEqual(len(TestProvider.calls),1)
        self.assertEqual(self.message("different",requestId=rid)[0],409)
        other=self.req("POST","/api/conversations",{})[1]["id"]
        self.assertEqual(self.req("GET","/api/conversations/"+other)[1]["messages"],[])
        self.req("DELETE",self.chat)
        self.assertEqual(self.req("GET",self.chat)[0],404)
    def test_provider_failures_and_retry(self):
        rid=str(uuid.uuid4())
        for code,expected in [(429,429),(401,503),(503,502)]:
            TestProvider.status=code
            self.assertEqual(self.message("Help",requestId=rid)[0],expected)
            self.assertEqual(self.req("GET",self.chat)[1]["messages"],[])
        TestProvider.status=200
        self.assertEqual(self.message("Help",requestId=rid)[0],200)
    def test_missing_key_timeout_malformed(self):
        with patch.dict(os.environ,{"AI_API_KEY":"","GROQ_API_KEY":""}):
            self.assertEqual(self.message("Help")[0],503)
        with patch.object(provider.request,"urlopen",side_effect=TimeoutError()):
            with self.assertRaises(provider.Problem) as e:
                provider.answer([],"en",None)
            self.assertEqual(e.exception.status,504)
        with patch.object(provider,"post",return_value={"choices":[]}):
            self.assertEqual(self.message("Help")[0],502)
    def test_concurrent_request(self):
        started, release=threading.Event(),threading.Event()
        def delayed(*args, **kwargs):
            started.set(); release.wait(3)
            return {"role":"assistant","content":"Test answer","sources":[]}
        with patch("conversations.answer",side_effect=delayed):
            worker=threading.Thread(target=self.message,args=("First",))
            worker.start()
            self.assertTrue(started.wait(2))
            self.assertEqual(self.message("Second")[0],409)
            self.assertEqual(self.req("DELETE",self.chat)[0],409)
            release.set();worker.join()
        self.assertEqual(len(self.req("GET",self.chat)[1]["messages"]),2)
    def test_assets_guides_and_expiry(self):
        for p in ["/","/assets/app.js","/assets/app.css","/hakku-icon.svg"]:
            with request.urlopen(self.url+p) as r:self.assertEqual(r.status,200)
        for stage in ["before","during","after"]:
            self.assertEqual(self.req("GET","/api/workflows/"+stage)[0],200)
        self.assertIn("Test seller",self.req("POST","/api/complaints/draft",{"fields":{"seller":"Test seller"}})[1]["draft"])
        self.assertEqual(self.req("GET","/api/missing")[0],404)
        store=Store(); key=store.create();store.items[key].touched-=7300
        with self.assertRaises(provider.Problem):store.history(key)

    def test_all_topics_reach_same_provider_with_original_content(self):
        prompts = [
            "Some random person beat me without my mistake. I have proof. What can I do legally?",
            "What if the proof is a video?", "Why is the sky blue?",
            "How do closures work in JavaScript?", "Make a two-week algebra study plan.",
            "How do I prepare for my first interview?", "Help me organize groceries.",
            "Should I take it?", "What might a zorbulator be?"
        ]
        for index, prompt in enumerate(prompts):
            status, data = self.message(prompt)
            self.assertEqual(status, 200)
            path, payload = TestProvider.calls[-1]
            self.assertEqual(path, "/chat/completions")
            self.assertEqual(TestProvider.authorization, "Bearer test-only")
            self.assertEqual([m["content"] for m in payload["messages"] if m["role"]=="user"], prompts[:index+1])
            self.assertEqual(len(data["messages"]),2*(index+1))

    def test_distinct_route_expiry_and_provider_errors(self):
        health = request.urlopen(self.url+"/api/health")
        with health:
            self.assertEqual(health.headers["X-HAKKU-API"], "chat-v3")
            self.assertEqual(json.load(health)["apiVersion"], "chat-v3")
        self.assertEqual(self.req("POST","/api/absent",{})[1]["code"],"route")
        TestProvider.status = 404
        with self.assertLogs(level="WARNING") as logs:
            status, body = self.message("Hello")
        self.assertEqual((status,body["code"]),(503,"model_endpoint"))
        self.assertIn("status=404",logs.output[0])
        self.assertNotIn("test-only",logs.output[0])
        self.req("DELETE",self.chat)
        self.assertEqual(self.message("Hello")[1]["code"],"expired")

    def test_full_completion_url_and_new_turn_after_failure(self):
        with patch.dict(os.environ,{"AI_BASE_URL":os.environ["AI_BASE_URL"]+"/chat/completions/"}):
            TestProvider.status=429
            self.assertEqual(self.message("first question")[0],429)
            TestProvider.status=200
            self.assertEqual(self.message("different question")[0],200)
            path, payload = TestProvider.calls[-1]
            self.assertEqual(path,"/chat/completions")
            self.assertEqual([m["content"] for m in payload["messages"][1:]],["different question"])
