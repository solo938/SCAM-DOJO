"""Mask sensitive values before text reaches any language model."""
import re
import unicodedata

EMAIL = re.compile(r"\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
UPI = re.compile(r"\b[\w.-]{2,}@[a-zA-Z]{2,}\b")
PAN = re.compile(r"\b[A-Za-z]{5}\d{4}[A-Za-z]\b")
# 3 or more digits, allowing spaces or hyphens between them (OTP, card, phone).
DIGITS = re.compile(r"\d(?:[\s,.-]?\d){2,}")

_WORDS = (
    "zero one two three four five six seven eight nine "
    "शून्य एक दो तीन चार पांच पाँच छह सात आठ नौ "
    "பூஜ்யம் ஒன்று இரண்டு மூன்று நான்கு ஐந்து ஆறு ஏழு எட்டு ஒன்பது "
    "শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয়"
).split()
_WORD = "(?:" + "|".join(map(re.escape, sorted(_WORDS, key=len, reverse=True))) + ")"
# Three or more spoken digit words in a row.
SPOKEN = re.compile(rf"(?<!\S){_WORD}(?:[\s,.-]+{_WORD}){{2,}}(?!\S)", re.IGNORECASE)


def redact(text: str) -> str:
    text = unicodedata.normalize("NFC", text)
    text = EMAIL.sub("[EMAIL]", text)
    text = UPI.sub("[UPI]", text)
    text = PAN.sub("[ID]", text)
    text = DIGITS.sub("[NUMBER]", text)
    return SPOKEN.sub("[NUMBER]", text)
