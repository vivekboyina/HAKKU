"""Small, offline India Code index. The model can cite only records selected for this turn."""
import calendar
import json
import re
import unicodedata
from pathlib import Path

RECORDS = json.loads((Path(__file__).parent / "knowledge/india.json").read_text(encoding="utf-8"))
BY_ID = {r["id"]: r for r in RECORDS}
LEGAL = re.compile(r"\b(lawyer|advocate|laws?|legal(?:ly)?|rights|right to|offen[cs]e|bail|police|court|complaint|tenant|landlord|rental deposit|sue|lawsuit|copyright|witness protection|no.contact order|eviction|inheritance|divorce|section|penalty|fir|bns|bnss|bsa|ipc|crpc|hakkulu)\b|చట్ట|హక్కు|ఫిర్యాదు|న్యాయ|పోలీసు", re.I)
FOLLOW = re.compile(r"^(?:what if (?:i|he|she|they|it|the (?:same|attacker|proof|police|evidence|person)|there (?:is|are) no witnesses)\b|what about (?:that|it|him|her|the same)|and if|then|they |he |she |it |yes\b|no\b|actually|same |can i use|can you explain that|continue\b|tell me more|what next|appudu|aithe|mari |అప్పుడు|అయితే|అదే|మరి|ఇంకా)", re.I)
FOREIGN = re.compile(r"\b(?:usa|united states|uk|united kingdom|california|canada|australia)\b", re.I)
GENERAL = re.compile(r"\b(?:javascript|python programming|coding tutorial|algebra|quantum mechanics|photosynthesis|laws? of motion|career planning|video edit(?:ing|or)|edit a video|photography|job interview)\b", re.I)
CRIMINAL = {"offence", "procedure", "evidence", "transition"}

def normalize(text):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFKC", text).casefold().replace("-", " ")).strip()

def contains(text, phrase):
    return re.search(r"(?<!\w)" + re.escape(phrase) + r"(?!\w)", text) is not None

def ranked(text):
    scores = []
    for record in RECORDS:
        hits = [len(a.split()) for a in record["aliases"] if contains(text, normalize(a))]
        if hits:
            scores.append((max(hits), len(hits), record))
    scores.sort(key=lambda entry: entry[:2], reverse=True)
    return [r for _, _, r in scores]

def period(text):
    """Conservative cutoff hint, never a determination of procedural applicability."""
    if re.search(r"before (?:1 |1st )?july 2024|pre[- ]july 2024", text):
        return "early"
    years = re.findall(r"\b(?:19|20)\d\d\b", text)
    if len(set(years)) > 1:
        return "unclear"
    if years:
        year = int(years[0])
        if year != 2024:
            return "early" if year < 2024 else "late"
        for n in range(1, 13):
            if re.search(r"\b(?:" + calendar.month_name[n].lower() + "|" + calendar.month_abbr[n].lower() + r")\b", text):
                return "early" if n < 7 else "late"
        month = re.search(r"\b2024[-/ ](\d{1,2})[-/ ]\d{1,2}\b", text)
        if not month:
            month = re.search(r"\b\d{1,2}[-/ .](\d{1,2})[-/ .]2024\b", text)
        if month and 1 <= int(month[1]) <= 12:
            return "early" if int(month[1]) < 7 else "late"
        return "unclear"
    if re.search(r"\btoday\b|ఈ రోజు|ఈరోజు|ivala", text):
        return "late"
    return None

def retrieve(history):
    questions = [normalize(m["content"]) for m in history if m["role"] == "user"]
    if not questions:
        return False, []
    current = questions[-1]
    if GENERAL.search(current) and not (ranked(current) or re.search(r"copyright|illegal|police|lawyer|complaint", current)):
        return False, []
    matched = ranked(current)
    legal = bool(matched or LEGAL.search(current))
    # Only a contiguous chain of elliptical follow-ups inherits the last topic.
    when = period(current)
    foreign = bool(FOREIGN.search(current))
    procedural = any(r["scope"] in {"procedure", "evidence"} for r in matched)
    linked = FOLLOW.search(current) or (not matched and when) or procedural
    if linked:
        for prev in reversed(questions[:-1]):
            old = ranked(prev)
            if GENERAL.search(prev) or not (old or LEGAL.search(prev) or FOLLOW.search(prev)):
                break
            if procedural and old and not any(r["scope"] in CRIMINAL for r in old):
                break
            legal |= bool(old or LEGAL.search(prev))
            when = when or period(prev)
            foreign |= bool(FOREIGN.search(prev))
            if old and not matched:
                if any(r["scope"] in CRIMINAL for r in old) and re.search(r"video|వీడియో|footage", current):
                    matched = [BY_ID["video"]]
                else:
                    matched = old
            if not FOLLOW.search(prev) and not (procedural and old and when is None):
                break
    if foreign:
        return legal, []
    # Ordinary assault questions need reporting procedure as well as classification.
    selected = {r["id"] for r in matched}
    if "classification" in selected and "nc" not in selected and len(matched) < 3:
        matched.append(BY_ID["nc"])
    scopes = {r["scope"] for r in matched}
    if when in ("early", "unclear") and scopes & CRIMINAL:
        # Old conduct may be reported today. Ask about pending proceedings
        # before presenting either procedure or evidence regime as applicable.
        saves = {"offence": "ipc", "procedure": "crpc", "evidence": "iea"}
        matched = [BY_ID[saves[r["scope"]]] if r["scope"] in saves else r for r in matched]
        matched.append(BY_ID["start"])
    matched.sort(key=lambda r: r["id"] != "emergency")
    unique = {r["id"]: r for r in matched}
    return legal, list(unique.values())[:3]

MARKER = re.compile(r"\[K:([a-zA-Z0-9_-]+)\]")
# Numbered legal provisions are rendered from server records only.
UNTRUSTED_REFERENCE = re.compile(
    r"(?:https?://|www\.|\]\s*\(|\[\d+\]|(?:§|\b(?:sections?|secs?\.?|articles?|arts?\.?|IPC|CrPC|BNSS|BNS|BSA)|సెక్షన్|అధికరణం)\s*[:.#-]?\s*\d)", re.I)

class ReferenceError(ValueError):
    pass

def resolve(text, records):
    available = {r["id"]: r for r in records}
    cited = []
    def replace(match):
        key = match[1]
        if key not in available:
            raise ReferenceError("unknown citation")
        if key not in cited:
            cited.append(key)
        return f"[{cited.index(key) + 1}]"
    plain = unicodedata.normalize("NFKC", text).translate(str.maketrans("", "", "*_​`"))
    if UNTRUSTED_REFERENCE.search(plain) or "[K:" in MARKER.sub("", text):
        raise ReferenceError("unvalidated reference")
    body = MARKER.sub(replace, text)
    sources = [{k: available[key][k] for k in ("id","provision","url","verified_on","summary")} for key in cited]
    return body, sources
