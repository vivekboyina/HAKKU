"""Bounded ephemeral conversations, with atomic, retry-safe exchanges."""
from dataclasses import dataclass, field
from threading import Lock
from time import monotonic
from uuid import uuid4
from provider import answer, Problem

@dataclass
class Conversation:
    turns: dict = field(default_factory=dict)
    touched: float = field(default_factory=monotonic)
    busy: bool = False

    def messages(self):
        return [message for pair in self.turns.values() for message in pair]

class Store:
    def __init__(self):
        self.items = {}
        self.lock = Lock()

    def create(self):
        with self.lock:
            now = monotonic()
            self.items = {k:v for k,v in self.items.items() if v.busy or now-v.touched < 7200}
            if len(self.items) >= 256:
                raise Problem(503, "Conversation capacity reached. Clear an old chat or try later.")
            key = str(uuid4())
            self.items[key] = Conversation()
            return key

    def lookup(self, key):
        chat = self.items.get(key)
        if not chat or (not chat.busy and monotonic()-chat.touched >= 7200):
            self.items.pop(key, None)
            raise Problem(404, "This conversation expired. Start a new conversation.", "expired")
        chat.touched = monotonic()
        return chat

    def history(self, key):
        with self.lock:
            return self.lookup(key).messages()

    def clear(self, key):
        with self.lock:
            if self.lookup(key).busy:
                raise Problem(409, "Wait for the current reply before clearing.")
            del self.items[key]

    def send(self, key, turn, text, lang, stage):
        with self.lock:
            chat = self.lookup(key)
            if turn in chat.turns:
                if chat.turns[turn][0]["content"] != text:
                    raise Problem(409, "This request identifier has already been used.")
                return chat.messages()
            if chat.busy:
                raise Problem(409, "Another reply is in progress. Retry after it finishes.")
            if len(chat.turns) >= 64:
                raise Problem(409, "Conversation is full. Start a new conversation.", "full")
            history = []
            budget = 32000 - len(text)
            # Reserve the first user account when dropping older exchanges.
            first = next(iter(chat.turns.values()), None)
            anchor = {"role":"user", "content":first[0]["content"][:600]} if first else None
            if anchor:
                budget -= len(anchor["content"])
            for pair in reversed(chat.turns.values()):
                size = sum(len(m["content"]) for m in pair)
                if size > budget:
                    break
                history[0:0] = pair
                budget -= size
            if anchor and (not history or history[0] is not first[0]):
                history.insert(0, anchor)
            user = {"role":"user", "content":text}
            chat.busy = True
        try:
            reply = answer([*history, user], lang, stage, structured=True)
            with self.lock:
                chat.turns[turn] = [user, reply]
                return chat.messages()
        finally:
            with self.lock:
                chat.busy = False
                chat.touched = monotonic()
