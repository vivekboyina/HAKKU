"""Load server-side settings without logging values. Nonblank shell values win."""
import os
import re
from pathlib import Path

ENV_FILE = Path(__file__).resolve().with_name(".env")

def load_env(path=ENV_FILE):
    if not path.is_file():
        return False
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        match = re.fullmatch(r"\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*", line)
        if not match:
            continue
        name, value = match.groups()
        if os.getenv(name, "").strip():
            continue
        if value.startswith(('"', "'")):
            end = value.find(value[0], 1)
            if end >= 1:
                value = value[1:end]
        else:
            value = re.split(r"\s+#", value, maxsplit=1)[0].strip()
        if value:
            os.environ[name] = value
    return True
