import pytest

from app.dojo.redact import redact


@pytest.mark.parametrize(
    "raw, secret",
    [
        ("my OTP is 482913", "482913"),
        ("card 4111 1111 1111 1111 ok", "1111"),
        ("OTP है ४८२९१३", "४८२९१३"),
        ("pay to sam@okaxis now", "sam@okaxis"),
        ("mail me at a.b@example.com", "example.com"),
        ("PAN ABCDE1234F", "ABCDE1234F"),
        ("code is four eight two nine", "eight two"),
        ("मेरा OTP चार आठ दो नौ है", "आठ दो"),
    ],
)
def test_masks_sensitive_values(raw, secret):
    assert secret not in redact(raw)


def test_keeps_ordinary_speech():
    text = "नहीं, मैं 2 मिनट बाद bank जाऊँगा"
    assert redact(text) == text
