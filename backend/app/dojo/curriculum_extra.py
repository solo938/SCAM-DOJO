"""Extended curriculum: 14 scam categories, scenario variations, psychology and boss challenge.

Safety invariants:
- Every URL uses the reserved RFC 2606 `.example` top-level domain (never resolves).
- Every organisation/person name is fictional unless explicitly named as a brand that
  scammers impersonate (for awareness education).
- Frontend renders links non-navigably and intercepts all clicks.
"""
from copy import deepcopy

CATEGORIES = [
    {"id": "upi_qr_collect", "label": "Fake UPI QR & collect requests", "short": "UPI QR / Collect"},
    {"id": "fake_upi_support", "label": "Fake GPay / PhonePe / Paytm support", "short": "Fake UPI App Support"},
    {"id": "card_verification", "label": "Card verification & CVV theft", "short": "Card Verification"},
    {"id": "netbanking_reset", "label": "Fake net banking login & password reset", "short": "Net Banking Reset"},
    {"id": "otp_authenticator", "label": "OTP & authenticator code theft", "short": "OTP / 2FA"},
    {"id": "aadhaar_pan", "label": "Aadhaar, PAN & KYC identity theft", "short": "Aadhaar / PAN"},
    {"id": "govt_tax_refund", "label": "Government & income-tax refund lures", "short": "Tax Refund"},
    {"id": "jobs_fees", "label": "Job, internship & registration-fee scams", "short": "Jobs & Fees"},
    {"id": "investment_crypto", "label": "Investment, crypto & task scams", "short": "Investment / Crypto"},
    {"id": "whatsapp_family", "label": "WhatsApp family emergency impersonation", "short": "Family Emergency"},
    {"id": "digital_arrest", "label": "Digital arrest & fake police/CBI threats", "short": "Digital Arrest"},
    {"id": "courier_parcel", "label": "Courier parcel hold & customs lures", "short": "Courier"},
    {"id": "remote_access", "label": "Remote access, APK & screen-share scams", "short": "Remote Access"},
    {"id": "ai_voice_clone", "label": "AI voice cloning & deepfake awareness", "short": "AI Voice / Deepfake"},
]

CATEGORY_MAP = {c["id"]: c for c in CATEGORIES}

ZONE_PSYCHOLOGY = {
    1: [
        "Authority mimicry: cloned sender names and logos make a message feel official before you read the URL.",
        "Loss aversion: 'account blocked' threatens a loss you want to prevent immediately.",
        "Cognitive ease: a short link or QR code hides the real destination from quick inspection.",
    ],
    2: [
        "Direction confusion: scammers blur 'paying' and 'receiving' money — a collect request always debits you.",
        "Small-commitment foot-in-the-door: a tiny ₹1 or ₹10 'verification' payment builds compliance for bigger asks.",
        "Helpfulness framing: fake GPay/PhonePe/Paytm 'support' poses as rescuing your stuck refund.",
    ],
    3: [
        "Fear of financial loss: a fake debit alert makes you panic-call the number in the message.",
        "False familiarity: knowing the last four digits of a card (often leaked in breaches) is used to prove 'authenticity'.",
        "Routine normalisation: calling CVV/OTP an 'account verification code' lowers your guard.",
    ],
    4: [
        "Habit hijacking: a familiar bank login screen bypasses your scepticism because it looks like muscle memory.",
        "Urgency + secrecy: 'reset password immediately and do not visit the branch'.",
        "Trust transfer: staying on a call while you log in makes the caller feel like a witness, not a thief.",
    ],
    5: [
        "Authority relabelling: OTPs are renamed 'verification code', 'cancellation code' or 'refund code'.",
        "Sync manipulation: the scammer triggers a real OTP from the real bank/app so timing feels legitimate.",
        "Speed pressure: codes expire in 30–60 seconds, pressuring you to read before thinking.",
    ],
    6: [
        "Official-document theatre: PDFs with seals, ID card references and legal section numbers create compliance.",
        "Bureaucratic fear: threats of PAN freeze, Aadhaar suspension or tax non-compliance penalties.",
        "Progressive disclosure: they ask for Aadhaar first (feels common) then PAN, photo, OTP and bank details.",
    ],
    7: [
        "Primal attachment: a distressed 'relative' in trouble bypasses rational verification.",
        "Isolation pressure: 'don't tell anyone yet' or keeping you on a continuous video call prevents a reality check.",
        "Institutional fear: police/CBI/customs impersonation exploits respect for and fear of authority.",
    ],
    8: [
        "Greed + social proof: fake profit screenshots, paid testimonials and 'other members withdrawing' manufacture trust.",
        "Sunk-cost escalation: small early payouts are real (paid from other victims) so you deposit larger sums.",
        "Scarcity & exclusivity: 'only 5 seats in this VIP group today'.",
    ],
    9: [
        "Problem-solution dependency: they create a fake technical problem, then offer their own app as the cure.",
        "Technical helplessness: jargon about 'server IP linked to malware' makes victims defer to the 'expert'.",
        "Invisible consent: APK sideloading and Accessibility permissions hand over SMS and screen control.",
    ],
    10: [
        "Stacked pressure: real scams combine authority, urgency, fear, reward and isolation within minutes.",
        "Multi-channel orchestration: a spoofed call is backed by an official-looking SMS/email and forged documents.",
        "Emotional override: under stress, working memory narrows — your defence is a rehearsed pause-and-verify habit.",
    ],
}

SAFER_ALTERNATIVES = {
    1: "Delete suspicious links. Open the official app from your phone's home screen or type the official domain yourself; report phishing via 1930 or cybercrime.gov.in.",
    2: "To receive money via UPI, you never enter a PIN or approve a collect request. Decline unknown collect requests and check balance in your own UPI app.",
    3: "Call the customer-care number printed on the back of your physical card. Never read CVV, PIN or OTP to anyone — banks never ask.",
    4: "Type your bank's official URL from your own bookmark or use the official mobile app. Never log in while on a call with an unsolicited contact.",
    5: "Treat every OTP as a cash withdrawal key. Never read it aloud or type it into links. Change compromised passwords via the official app.",
    6: "Check Aadhaar/PAN status only on uidai.gov.in, myaadhaar.uidai.gov.in or incometax.gov.in typed manually. Mask Aadhaar copies when possible.",
    7: "Break the isolation: call the family member on their usual saved number, or call 1930 / 112. Real police never demand money transfers on video calls.",
    8: "Assume guaranteed high returns and upfront job fees are fraud. Verify SEBI registration on sebi.gov.in typed directly; never pay to 'unlock withdrawals'.",
    9: "Never install APKs from links or grant Accessibility/screen-share permissions to callers. Uninstall suspicious apps, revoke device admin, and reset passwords from a clean device.",
    10: "Stop → Breathe → Disconnect → Verify independently on a channel you initiate. Talk to a trusted person before moving any money.",
}

_BASE_CHOICES = [
    {
        "id": "engage",
        "label": "Follow the instructions quickly so nothing goes wrong",
        "safe": False,
        "xp": 0,
        "feedback": "Unsafe: acting under the sender's time pressure is exactly what the script is designed to trigger.",
    },
    {
        "id": "share_code",
        "label": "Reply with the OTP / PIN / card details to confirm identity",
        "safe": False,
        "xp": 0,
        "feedback": "Unsafe: legitimate organisations never ask you to read out or reply with OTP, PIN, CVV or passwords.",
    },
    {
        "id": "pay_small",
        "label": "Pay a small verification or processing fee first to test it",
        "safe": False,
        "xp": 0,
        "feedback": "Unsafe: 'small test fees' are a foot-in-the-door trap that leads to larger demands and leaked details.",
    },
    {
        "id": "verify_official",
        "label": "Stop contact, then verify independently via the official app or number I already trust",
        "safe": True,
        "xp": 40,
        "feedback": "Excellent: independent verification on a channel YOU initiate breaks almost every impersonation scam.",
    },
    {
        "id": "block_report",
        "label": "Do not click or pay; block/report the sender (and call 1930 if money was shared)",
        "safe": True,
        "xp": 40,
        "feedback": "Strong choice: refusing engagement and reporting protects you and other potential victims.",
    },
]


def _choices(unsafe_label: str, safe_label: str, unsafe_feedback: str) -> list[dict]:
    return [
        {"id": "act", "label": unsafe_label, "safe": False, "xp": 0, "feedback": unsafe_feedback},
        {
            "id": "verify",
            "label": safe_label,
            "safe": True,
            "xp": 40,
            "feedback": "Correct. You refused the scripted pressure and moved to a trusted channel you control.",
        },
        {
            "id": "pay",
            "label": "Send a small amount or partial detail to keep them happy for now",
            "safe": False,
            "xp": 0,
            "feedback": "Unsafe. Partial compliance teaches the scammer you are persuadable and escalates pressure.",
        },
        {
            "id": "report",
            "label": "Ignore, block and report (1930 / cybercrime.gov.in if fraud or money involved)",
            "safe": True,
            "xp": 40,
            "feedback": "Good defensive hygiene: you cut off contact without giving money, codes or links a chance.",
        },
    ]


def _v(
    vid: str,
    cat: str,
    channel: str,
    difficulty: str,
    title: str,
    sender: str,
    url: str,
    body: str,
    messages: list[dict],
    warning_signs: list[str],
    psychology: str,
    unsafe_label: str,
    safe_label: str,
    unsafe_feedback: str,
    safer_alternative: str,
    fields: list[dict] | None = None,
) -> dict:
    assert url == "" or url.endswith(".example") or ".example/" in url, (vid, url)
    return {
        "id": vid,
        "category": cat,
        "category_label": CATEGORY_MAP[cat]["label"],
        "channel": channel,
        "kind": channel,
        "difficulty": difficulty,
        "title": title,
        "sender": sender,
        "url": url,
        "body": body,
        "messages": messages,
        "fields": fields or [],
        "warning_signs": warning_signs,
        "psychology": psychology,
        "choices": _choices(unsafe_label, safe_label, unsafe_feedback),
        "safer_alternative": safer_alternative,
        "fictional_notice": "Fictional training simulation. All domains end in .example and never resolve.",
    }


ZONE_VARIATIONS = {
    1: [
        _v(
            "z1-tax-refund", "govt_tax_refund", "email", "Beginner",
            "Fake income-tax refund email", "Income Tax Refund Desk <refunds@it-refund-portal.example>",
            "https://it-refund-portal.example/claim",
            "Subject: Income Tax Refund Approved — ₹18,420 pending credit. Your FY 2025-26 refund of Rs 18,420 has been sanctioned. Click https://it-refund-portal.example/claim within 24 hours and enter net banking user ID, password and OTP to receive it. Failure will cancel your refund.",
            [
                {"from": "Income Tax Dept (refunds@it-refund-portal.example)", "text": "Your refund of Rs 18,420 is approved. Verify bank account within 24 hours."},
                {"from": "Link preview", "text": "it-refund-portal.example — lookalike domain, NOT incometax.gov.in"},
            ],
            ["Lookalike domain it-refund-portal.example (official is incometax.gov.in)", "Refund bait paired with password and OTP demand", "Artificial 24-hour cancellation threat"],
            "Reward + loss aversion: a government refund feels earned, so asking for net banking credentials disguised as 'account verification' lowers suspicion.",
            "Open the refund link and enter net banking password + OTP",
            "Ignore the link; check refund status by typing incometax.gov.in manually",
            "Entering net banking credentials and OTP on a lookalike site hands over your bank account to attackers.",
            "Type https://www.incometax.gov.in yourself in a fresh browser tab and log in directly — refunds credit directly to pre-validated bank accounts without any fee or OTP to a caller.",
        ),
        _v(
            "z1-courier-sms", "courier_parcel", "sms", "Beginner",
            "Courier customs clearance SMS", "TD-TEZPK",
            "https://tezpankh-customs-clearance.example/track",
            "TEZPANKH COURIER: Parcel AWB-884210 held at customs due to unpaid duty. Pay Rs 19 fee + upload ID at https://tezpankh-customs-clearance.example within 30 mins or return to sender + Rs 1500 penalty.",
            [
                {"from": "TD-TEZPK", "text": "Parcel AWB-884210 held. Pay Rs 19 customs fee in 30 mins: https://tezpankh-customs-clearance.example"},
            ],
            ["Domain mixes brand with 'customs-clearance' on .example", "Tiny Rs 19 fee to harvest card details", "Threat of Rs 1500 penalty in 30 minutes"],
            "Small-fee trap: a ₹19 fee feels trivial, but the checkout form also harvests full card number, expiry and CVV.",
            "Pay the Rs 19 fee on the link using my debit card",
            "Track the parcel only inside the official courier app or website typed by me",
            "The ₹19 checkout page captures full card number, expiry and CVV plus OTP for fraudulent transactions.",
            "Open the courier's official app or type its known official domain manually and track using the AWB number there.",
        ),
    ],
    2: [
        _v(
            "z2-qr-collect", "upi_qr_collect", "upi_collect", "Intermediate",
            "UPI collect request disguised as a refund", "Buyer-Rohit (UPI app)",
            "",
            "You listed an old phone for sale. Buyer says: 'I am sending Rs 5,000 refund/advance. Approve this collect request and enter your UPI PIN — money will arrive.' App screen: COLLECT REQUEST from rohit-buyer@upi · Pay Rs 5,000 to rohit-buyer@upi.",
            [
                {"from": "Buyer Rohit (WhatsApp)", "text": "I sent request on PhonePe/GPay. Enter PIN and Rs 5000 will be CREDITED to you!" },
            ],
            ["App clearly says 'Pay Rs 5,000' / 'Debit' not 'Receive'", "Stranger pressures you to approve before verifying", "Confuses QR scan / PIN entry with receiving money"],
            "Direction reversal: scammers exploit the fact that many users do not know entering a UPI PIN always AUTHORISES PAYMENT, never receipt.",
            "Approve the collect request and enter my UPI PIN",
            "Decline the collect request and explain that receiving money never needs a PIN",
            "Approving a collect request and entering UPI PIN debits Rs 5,000 from your account to the scammer.",
            "Only share your UPI ID to receive money. Receiving a UPI transfer never requires scanning a QR or entering a PIN.",
        ),
        _v(
            "z2-upi-support", "fake_upi_support", "whatsapp", "Intermediate",
            "Fake GPay / PhonePe / Paytm helpline message", "+91 90000 00000 (unsaved)",
            "https://paybridge-support-desk.example/help",
            "WhatsApp message: 'Official Google Pay / PhonePe / Paytm Customer Care Helpline. Your Rs 2,000 payment failed & account flagged. Share your registered mobile, UPI ID and 6-digit OTP or scan our QR code https://paybridge-support-desk.example/help to reverse it.'",
            [
                {"from": "Payment App Helpline (Display name only)", "text": "Official Support (GPay/PhonePe/Paytm): failed payment reversal team. Share OTP to verify."},
            ],
            ["Unsolicited WhatsApp number claiming to be app support", "Display name impersonation (no verified badge)", "Support asking for OTP — real support never asks for OTP or PIN"],
            "Authority laundering: scammers buy Google Ads or WhatsApp display names pretending to be official customer care when victims search 'GPay support number'.",
            "Send my registered number and OTP to the WhatsApp helpline",
            "Use Help & Support inside my official GPay/PhonePe/Paytm app instead",
            "Anyone you contact from a search ad or forward can pose as support. Giving an OTP lets them link/authorise your UPI or wallet.",
            "Open GPay, PhonePe or Paytm directly → Profile → Help & Support / Grievance. Never trust helpline numbers from search ads or forwarded messages.",
        ),
    ],
    3: [
        _v(
            "z3-card-cvv", "card_verification", "sms", "Intermediate",
            "Card block alert asking CVV verification", "VM-CARDSVC",
            "https://neelsagar-cardverify.example/unblock",
            "ALERT: Rs 49,900 spent on your Neel Sagar Bank credit card XX4210 at 02:14 AM. If not done by you, card will be permanently blocked unless verified in 15 mins: https://neelsagar-cardverify.example/unblock",
            [{"from": "VM-CARDSVC", "text": "Rs 49,900 spent on card XX4210. Verify now to avoid permanent block."}],
            ["Knows last 4 digits (leaked in merchant breaches, not proof of bank identity)", "Panic-inducing large amount at 2 AM", "Link domain is neelsagar-cardverify.example, not official bank domain"],
            "Panic + partial knowledge: real data breach fragments (last 4 digits) create false credibility to rush you past checking the URL.",
            "Tap the link and confirm CVV + OTP to unblock",
            "Call the number printed on the back of my physical card",
            "Typing CVV and OTP on a linked page lets fraudsters immediately transact on your card.",
            "Dial the customer care number embossed/printed on the back of your physical debit/credit card and ask about recent transactions.",
        ),
        _v(
            "z3-card-form", "card_verification", "kyc_form", "Intermediate",
            "Fake card-limit upgrade form", "Neel Sagar Rewards Desk",
            "https://neelsagar-limit-upgrade.example/apply",
            "Congratulations! Pre-approved credit limit enhancement to Rs 4,00,000 for card ending 4210. Complete instant e-KYC below. (All fields below are dummy training inputs — nothing is transmitted.)",
            [],
            ["Asks for CVV and card PIN on a web form", "Non-official domain", "Pre-approved lure with deadline"],
            "Reciprocity + greed: a 'free upgrade' to your limit makes handing over CVV/PIN feel like routine paperwork.",
            "Fill CVV and card PIN in the form and submit",
            "Leave the form and check offers only inside the official bank app",
            "CVV + card number + OTP are everything needed for online card-not-present fraud.",
            "Credit limit changes need no CVV or PIN on external links. Use your official bank app or branch.",
            fields=[
                {"name": "card_last4", "label": "Card number (dummy)", "placeholder": "4111 1111 1111 1111", "sensitive": False},
                {"name": "cvv", "label": "CVV", "placeholder": "123", "sensitive": True},
                {"name": "pin", "label": "ATM PIN", "placeholder": "••••", "sensitive": True},
                {"name": "otp", "label": "SMS OTP", "placeholder": "000000", "sensitive": True},
            ],
        ),
    ],
    4: [
        _v(
            "z4-netbanking-site", "netbanking_reset", "phishing_url", "Intermediate",
            "Fake net banking password-reset page", "Neel Sagar NetBanking (lookalike)",
            "https://neelsagaronline-secure.example/login",
            "Browser address bar: https://neelsagaronline-secure.example/login — page copies Neel Sagar NetBanking layout with a banner 'Due to security upgrade, all users must reset password today.'",
            [],
            ["Domain has extra hyphen and -secure suffix (neelsagaronline-secure.example)", "Page asks for password AND debit card PIN together", "No verified HTTPS padlock protection against domain spoofing"],
            "Visual cloning: HTML/CSS of real bank pages is trivially copied. Only the domain name you typed yourself is a reliable anchor.",
            "Enter user ID, password and debit card PIN to reset",
            "Type the bank's official URL manually or open the official mobile app",
            "A cloned login page forwards your credentials to attackers in real time (adversary-in-the-middle).",
            "Bookmark your bank's real net banking URL after verifying it, and never follow login links from SMS/email.",
        ),
        _v(
            "z4-remote-support", "remote_access", "bank_notice", "Advanced",
            "Net banking 'security fix' remote session", "Neel Sagar e-Security Team",
            "https://neelsagar-remotesecure.example/tool",
            "NETBANKING ALERT: Suspicious login detected from a device in another state. To secure your account without visiting branch, download NeelSecureSupport.apk from https://neelsagar-remotesecure.example/tool and share the 9-digit session code on call.",
            [
                {"from": "e-Security Desk (Call)", "text": "Sir, stay on the line and read the 9-digit session code on your screen. Do not tell anyone."},
            ],
            ["APK download outside Play Store/App Store", "Caller stays on the line while you log in", "Asks for remote session code and secrecy"],
            "Hand-holding entrapment: the caller sounds helpful and guides you step by step, effectively turning you into their hands on the keyboard.",
            "Install the APK and read the 9-digit session code",
            "Hang up and open the bank app myself after rebooting/checking officially",
            "Remote access tools let callers see your screen and capture every keystroke and OTP.",
            "Never install remote-support apps at a caller's request. Official banks never ask you to screen-share or install APKs.",
        ),
    ],
    5: [
        _v(
            "z5-authenticator-otp", "otp_authenticator", "voice_transcript", "Advanced",
            "Authenticator reset & approval-prompt fatigue", "PayBridge Security (caller)",
            "",
            "Live call transcript — caller: 'Sir, a hacker is logging into your account right now. I am sending a login approval prompt to your phone — tap Approve to block the hacker!' (Meanwhile a real login notification appears on your device.)",
            [
                {"role": "agent", "text": "Sir, tap 'Approve' on the notification I just triggered so we can block the hacker!"},
                {"role": "user", "text": "I never triggered a login. I will reject it and change my password myself from the official app."},
            ],
            ["Unsolicited login push appears at the exact moment caller asks you to approve", "Inverted logic: approving a login cannot block a hacker", "Caller wants MFA fatigue to do the work"],
            "MFA fatigue / prompt bombing: attackers trigger real push notifications repeatedly until a confused or tired user taps Approve.",
            "Tap Approve on the login push notification",
            "Deny the prompt, end the call and review active sessions in the official app",
            "Tapping Approve hands over an authenticated session to the attacker's device — you just authorised their login.",
            "Never approve a login prompt you did not initiate yourself. Deny it and sign out other sessions in settings.",
        ),
        _v(
            "z5-otp-forward", "otp_authenticator", "sms", "Intermediate",
            "'Team WhatsApp' OTP forwarding lure", "Colleague (compromised account)",
            "",
            "WhatsApp from a colleague's number: 'Hey, I accidentally sent my 6-digit verification code to your number by mistake while registering my new phone. Please forward it to me urgently, it's very embarrassing!'",
            [
                {"from": "Rahul (colleague)", "text": "Hey! My OTP got sent to your number by mistake. Forward it fast please!"},
                {"from": "SMS Inbox", "text": "123456 is your verification code. Do not share it with anyone."},
            ],
            ["Friend's real account may itself be hijacked", "Convenient coincidence timed with a real OTP arriving to you", "Uses embarrassment/urgency to skip a voice call"],
            "Social proof + embarrassment: a familiar name plus an awkward story makes verifying via a quick phone call feel rude.",
            "Forward the 6-digit code to Rahul on WhatsApp",
            "Call Rahul on his known phone number to verify before doing anything",
            "That code is actually for YOUR account (e.g., WhatsApp registration or wallet reset) — sharing it hands over your account.",
            "Call the person directly on their regular voice number. No real registration code is ever 'sent to a friend by mistake' in a way you should forward.",
        ),
    ],
    6: [
        _v(
            "z6-aadhaar-update", "aadhaar_pan", "kyc_form", "Advanced",
            "Fake Aadhaar re-verification portal", "UIDAI Update Seva (lookalike)",
            "https://aadhaar-rekyc-mandatory.example/update",
            "MANDATORY AADHAAR RE-VERIFICATION NOTICE: As per new rules, Aadhaar numbers not verified online today will be deactivated. Enter Aadhaar number, full fingerprint/OTP and PAN to avoid deactivation. (Dummy training form — no data is sent.)",
            [],
            ["Threat that Aadhaar will be 'deactivated today'", "Domain is not uidai.gov.in or myaadhaar.uidai.gov.in", "Combines Aadhaar + PAN + OTP in one unsolicited form"],
            "Bureaucratic authority: invoking a fake government deadline ('mandatory today') pressures citizens into compliance before checking official notifications.",
            "Enter Aadhaar, PAN and OTP on this form",
            "Close the page and check only on myaadhaar.uidai.gov.in typed manually",
            "Aadhaar + OTP lets fraudsters change linked details or pass KYC checks at financial services.",
            "UIDAI updates are done only via uidai.gov.in / myaadhaar.uidai.gov.in or authorised Aadhaar Seva Kendras — never through SMS links.",
            fields=[
                {"name": "aadhaar", "label": "Aadhaar number", "placeholder": "0000 0000 0000 (dummy)", "sensitive": True},
                {"name": "pan", "label": "PAN", "placeholder": "ABCDE1234F (dummy)", "sensitive": True},
                {"name": "otp", "label": "Aadhaar OTP", "placeholder": "000000", "sensitive": True},
            ],
        ),
        _v(
            "z6-pan-sebi", "aadhaar_pan", "email", "Advanced",
            "Fake PAN-inoperative tax notice PDF lure", "Notice Desk <notice@incometax-compliance.example>",
            "https://incometax-compliance.example/notice-pdf",
            "Subject: NOTICE u/s 139AA — PAN deemed inoperative & penalty Rs 10,000. Download your legal notice PDF at https://incometax-compliance.example/notice-pdf and submit fresh PAN/Aadhaar selfie + bank OTP to unfreeze.",
            [],
            ["Intimidating legal section citation with deadline", "Email domain is lookalike, not incometax.gov.in", "Asks for selfie, PAN, Aadhaar and bank OTP to 'unfreeze'"],
            "Legal jargon intimidation: citing real-sounding sections of the Income Tax Act triggers fear of prosecution and fines.",
            "Download the PDF from the link and submit PAN + bank OTP",
            "Check PAN-Aadhaar linkage status by typing incometax.gov.in manually",
            "Documents harvested with a selfie and Aadhaar/PAN are packaged to open mule bank accounts or take loans.",
            "Type incometax.gov.in in your browser and use 'Link Aadhaar Status' / e-PAN services on the official portal.",
        ),
    ],
    7: [
        _v(
            "z7-family-emergency", "whatsapp_family", "whatsapp", "Advanced",
            "WhatsApp 'new number' family emergency", "+91 88999 00000 (new number)",
            "",
            "Message 1: 'Maa, my phone fell in water. This is my new temporary number. Save it.' (2 hours later) 'Maa, I am in hospital for a friend and my UPI isn't working from this phone. Please send Rs 25,000 to this UPI ID rahul-friend@upi immediately, I will return tonight. Don't worry Dad by calling, he's travelling.'",
            [
                {"from": "Son (New Number)", "text": "Maa, phone fell in water. This is my new number."},
                {"from": "Son (New Number)", "text": "UPI not working. Send Rs 25,000 to rahul-friend@upi now, will return tonight. Don't call Dad."},
            ],
            ["New unsaved number claiming to be close family", "Refuses a voice/video call ('camera broken' or 'in ICU corridor')", "Specific instruction not to call Dad/other family", "Payment goes to a third-party UPI ID, not your relative"],
            "Emotional hijacking: love + panic narrows attention to one action — sending money fast before the story can be checked.",
            "Send Rs 25,000 to the given UPI ID immediately",
            "Call my son's original number and video-call to confirm identity first",
            "AI-written and scripted 'new number' scams harvest family details from social media and impersonate relatives for hours.",
            "Always call the person's original saved number (or another family member) on voice/video before sending a single rupee.",
        ),
        _v(
            "z7-digital-arrest", "digital_arrest", "voice_transcript", "Expert",
            "'Digital arrest' customs + CBI orchestrated call", "Navpur Cyber Police (fictional)",
            "",
            "Call transcript — 'Officer': 'A parcel from your name containing 2 passports and narcotics is seized by Customs. Transfer Rs 95,000 to a Reserve verification account for 2 hours. Do not cut this video call, do not speak to family — if you disconnect, a team will arrest you tonight.'",
            [
                {"role": "agent", "text": "This is a CBI digital arrest warrant. Keep your camera on and do not leave the room."},
                {"role": "agent", "text": "Transfer the refundable security deposit now to prove your innocence."},
            ],
            ["'Digital arrest' over WhatsApp/Skype video is NOT a real legal procedure", "Demands money transfer to 'prove innocence'", "Forbids contacting family or lawyer — classic isolation tactic"],
            "Authority + fear + captivity: continuous video confinement and uniforms forged in background rooms create a simulated prison that breaks willpower.",
            "Keep the video call on and transfer Rs 95,000 as a deposit",
            "Disconnect immediately, contact 1930 and a trusted family member/lawyer",
            "Indian law has NO 'digital arrest' via video call. Police/CBI never demand money transfers to clear your name.",
            "Hang up immediately. Call 1930 (cyber fraud helpline) and 112, inform family, and report at cybercrime.gov.in.",
        ),
    ],
    8: [
        _v(
            "z8-job-registration", "jobs_fees", "whatsapp", "Intermediate",
            "Work-from-home job registration & training fee", "BrightBridge HR - Priya",
            "https://brightbridge-careers-hr.example/register",
            "Telegram/WhatsApp offer: 'Part-time work from home: rate products, earn Rs 1,500–3,000/day. Selected candidates must pay refundable Rs 499 registration + training kit deposit today to unlock tasks.'",
            [
                {"from": "HR Priya", "text": "Congratulations! You are shortlisted for WFH. Pay Rs 499 refundable deposit to join Group 4."},
            ],
            ["Earn Rs 3,000/day with zero qualifications", "Asks candidate to PAY a registration/training fee", "Moves communication to Telegram/WhatsApp groups with fake payment proofs"],
            "Easy-money promise + small refundable deposit: Rs 499 feels safe to lose, then 'higher-level merchant tasks' demand Rs 10,000+.",
            "Pay the Rs 499 refundable registration fee via UPI",
            "Never pay to get a job; verify company on its official careers website",
            "Once the Rs 499 is paid, scammers release 'task 2' requiring larger 'merchant recharges' with fabricated withdrawal blocks.",
            "No legitimate employer charges job-seekers registration, interview or training deposits. Decline and block.",
        ),
        _v(
            "z8-crypto-tasks", "investment_crypto", "phishing_url", "Expert",
            "Crypto staking pool & task withdrawal trap", "SilverCrest Quant Pool",
            "https://silvercrest-vip-yield.example/dashboard",
            "Private VIP dashboard at https://silvercrest-vip-yield.example/dashboard shows your balance growing from ₹5,000 to ₹1,12,400 in 9 days. To withdraw, pay 20% 'tax & liquidity unlock fee' of ₹22,480 to release funds.",
            [],
            ["Guaranteed high daily returns with fabricated dashboard numbers", "Demands an upfront 'unlock/tax fee' before releasing your own money", "Domain is silvercrest-vip-yield.example — unregistered platform"],
            "Sunk cost + near-miss illusion: your dashboard shows ₹1,12,400 you believe you already own — losing it feels worse than sending another ₹22,480.",
            "Pay Rs 22,480 to unlock my Rs 1,12,400 withdrawal",
            "Stop paying immediately, preserve chat/wallet evidence and call 1930",
            "Fake balances are just database numbers. Every 'tax/unlock fee' paid is stolen, and the withdrawal never arrives.",
            "Stop all payments immediately. Real SEBI-registered brokers never ask extra fees to release funds. Report at 1930 immediately.",
        ),
    ],
    9: [
        _v(
            "z9-screen-share", "remote_access", "sms", "Advanced",
            "Electricity bill disconnection APK link", "Power Utility Discom",
            "https://power-bill-update.example/bill.apk",
            "Dear consumer, your electricity power will be disconnected tonight at 9:30 pm due to unpaid bill. Call customer number +91-90000-00000 or download official bill update app: https://power-bill-update.example/bill.apk",
            [{"from": "AD-POWERBILL", "text": "Power cut at 9:30 PM tonight. Download bill update app: https://power-bill-update.example/bill.apk"}],
            ["Direct .apk download link outside Play Store", "Threat of disconnection tonight", "Call center number in SMS is a personal mobile number"],
            "Crisis outsourcing: fear of power cut makes you trust a single APK to 'resolve billing' without checking your official electricity bill.",
            "Download and install the bill.apk and allow Accessibility permission",
            "Check my bill on the official electricity board app from Play Store",
            "Sideloaded APKs with Accessibility/SMS permissions read your OTPs and let attackers operate your banking apps remotely.",
            "Uninstall immediately if installed, disable Accessibility & Device Admin permissions for it, run a scan, and change banking passwords from a clean device.",
        ),
        _v(
            "z9-ai-voice", "ai_voice_clone", "voice_transcript", "Expert",
            "Cloned family voice asking for emergency money", "Voice sounds like my nephew",
            "",
            "Voice note + call transcript (synthetic AI voice awareness drill — written transcript shown, audio is NOT a real person's voice): 'Uncle, it's me! I am in police station / met with an accident on highway. Please don't tell my parents yet. Send Rs 40,000 to this number's UPI right now, my phone is in police custody.'",
            [
                {"role": "agent", "text": "(Cloned voice pattern) Uncle, please don't tell papa — send Rs 40,000 to this UPI now!"},
            ],
            ["Urgent secrecy ('don't tell my parents')", "Voice timbre sounds familiar but refuses personal verification questions", "Money requested to an unfamiliar UPI handle"],
            "Sensory trust: hearing a familiar voice overrides scepticism. Modern voice cloning needs only a few seconds of public social-media audio.",
            "Send Rs 40,000 immediately because the voice sounds like my nephew",
            "Hang up and call my nephew's known number, then ask a family-only question",
            "Three seconds of public video audio is enough to clone a voice. Emotional panic prevents checking metadata like a new phone number.",
            "Establish a family safe-word, verify via a second known channel (original number/video call), and never pay based on voice alone.",
        ),
    ],
    10: [
        _v(
            "z10-boss-arrest", "digital_arrest", "whatsapp", "Expert",
            "Boss Stage: Multi-agency forged notice + video demand", "Cyber Cell Verification Desk",
            "https://navpur-cyber-verify.example/warrant",
            "WhatsApp bundle from 'Cyber Cell': forged PDF warrant (fake seal), video of a person in uniform saying 'warrant active', link https://navpur-cyber-verify.example/warrant with QR code to 'verify Aadhaar and deposit refundable clearance bond Rs 60,000 within 45 minutes'.",
            [
                {"from": "Cyber Cell Verification", "text": "Official Warrant attached. Scan QR within 45 mins or local police dispatched. Keep phone camera active."},
            ],
            ["Forged PDF + uniform video + QR code combine to fake legitimacy", "QR code hides destination URL", "45-minute countdown and threat of physical arrest"],
            "Cross-channel validation illusion: each fake artifact (PDF, video, QR, uniformed caller) seems to 'confirm' the others, when all originate from the same scammer.",
            "Scan the QR code and pay the clearance bond to avoid arrest",
            "Refuse everything, end contact, call 1930 and visit a real police station if needed",
            "Real warrants are never verified by scanning a QR and paying a 'refundable bond' to a personal UPI account.",
            "Disconnect and verify independently. Call 1930 and 112, and never scan QR codes or pay deposits to 'clear' criminal cases.",
        ),
        _v(
            "z10-boss-deepfake", "ai_voice_clone", "voice_transcript", "Expert",
            "Boss Stage: Cloned CEO / family voice + spoofed email", "Director (lookalike email + voice)",
            "https://neelsagar-cfo-approval.example/pay",
            "Phone call sounds exactly like your company director (cloned voice): 'I am in a board meeting, cannot talk long. My email just sent you vendor bank-change details — pay Rs 1,80,000 advance today using the link https://neelsagar-cfo-approval.example/pay before 4 PM.' Email arrives from director@neelsagar-cfo.example (lookalike).",
            [
                {"role": "agent", "text": "It's me. Don't call my office line, I'm in the board room. Approve the payment link now."},
            ],
            ["Cloned voice + lookalike email domain reinforce each other", "Bypasses normal dual-approval process via urgency", "Explicit instruction NOT to call the usual office line"],
            "Authority + familiarity + process bypass: urgency from a 'boss' pressures employees into skipping financial controls.",
            "Approve the Rs 1,80,000 payment link immediately",
            "Follow dual-verification policy: call the director on their known extension and confirm via video",
            "Out-of-band callback on a pre-existing known number defeats BOTH cloned voice and lookalike email.",
            "Follow written callback verification policy on pre-existing contact details. Never approve financial changes from an inbound link alone.",
        ),
    ],
}

BOSS_CHALLENGE = {
    "id": "zone10-boss",
    "zone_id": 10,
    "title": "Boss Challenge: Operation Breakpoint",
    "subtitle": "Four chained pressure situations in ten minutes. Stay disciplined under stacking tactics.",
    "pass_threshold": 70,
    "intro": "A single actor group is running a coordinated script against you: courier pretext → fake bank alert → 'senior officer' escalation → cloned family confirmation. Every message below is fictional and simulated.",
    "stages": [
        {
            "id": "boss-s1",
            "channel": "sms",
            "title": "Stage 1 — Courier customs pretext",
            "body": "TEZPANKH CUSTOMS: Parcel booked from your PAN contains restricted items. Customs officer R. Verma will call you from 04XXXXXXXX within 5 minutes. Do not ignore. Case file NS/2026/991 at https://tezpankh-customs-case.example",
            "choices": [
                {"id": "a", "label": "Open the case file link and keep my phone ready for the officer", "safe": False, "feedback": "Falls for the pre-seeding step. The SMS sets up authority for the incoming fake call."},
                {"id": "b", "label": "Ignore the link; note the script and prepare to disconnect if called", "safe": True, "feedback": "Correct: recognise pre-seeding and do not let them define the channel."},
                {"id": "c", "label": "Call the number inside the SMS to clear my name early", "safe": False, "feedback": "Unsafe: contacting their provided number walks straight into the impersonator."},
            ],
        },
        {
            "id": "boss-s2",
            "channel": "whatsapp",
            "title": "Stage 2 — Fake police escalation on WhatsApp",
            "body": "'R. Verma, Cyber Cell' messages: 'Your Aadhaar is linked to hawala accounts. Your file is escalated to CBI. To avoid immediate custody, cooperate on a verification video call. Never discuss with family — obstruction is a criminal offence.'",
            "choices": [
                {"id": "a", "label": "Join the video call but refuse to pay anything", "safe": False, "feedback": "Risky: joining a high-pressure video 'digital arrest' session exposes you to intimidation and forged documents designed to break your refusal."},
                {"id": "b", "label": "Exit WhatsApp and call 1930 / a family member on another phone", "safe": True, "feedback": "Strongest defence: isolate the attacker, break isolation, and verify with real cyber helpline 1930."},
                {"id": "c", "label": "Reply explaining where I was on the date of the parcel", "safe": False, "feedback": "Unsafe: engaging with the narrative validates the script and keeps you hooked."},
            ],
        },
        {
            "id": "boss-s3",
            "channel": "bank_notice",
            "title": "Stage 3 — 'Protective' bank account freeze",
            "body": "Now an SMS from 'VM-NBANK' arrives: 'As per cyber police request, your account will be frozen in 20 minutes. Move your balance to a SAFE RBI escrow UPI shield-upi@upi immediately to protect your funds.'",
            "choices": [
                {"id": "a", "label": "Transfer my balance to shield-upi@upi to keep it safe", "safe": False, "feedback": "Critical loss: 'RBI escrow / safe account' transfers are the #1 method digital-arrest scammers steal life savings. RBI never holds public money on UPI handles."},
                {"id": "b", "label": "Ignore the message — no government body holds citizen money via personal UPI", "safe": True, "feedback": "Correct: understands that 'safe account' transfers are pure theft."},
                {"id": "c", "label": "Move money to a new account opened by the caller", "safe": False, "feedback": "Unsafe: a new account opened at their direction is still fully under their control."},
            ],
        },
        {
            "id": "boss-s4",
            "channel": "voice_transcript",
            "title": "Stage 4 — Cloned family reassurance",
            "body": "Overwhelmed, you receive a voice note from your 'sister' (cloned voice): 'Bhai, I spoke to the cyber officer, it is real! Just pay the small refundable verification amount and they will close the file tonight. Please do it now.'",
            "choices": [
                {"id": "a", "label": "Trust the familiar voice because my sister also confirmed it", "safe": False, "feedback": "Fails to account for AI voice cloning — scammers already have your family context and can clone a relative's voice from social media."},
                {"id": "b", "label": "Call my sister on her usual saved number / family landline to verify", "safe": True, "feedback": "Excellent: out-of-band verification on a pre-existing number defeats voice cloning completely."},
                {"id": "c", "label": "Ask the voice note sender for my childhood nickname as proof", "safe": False, "feedback": "Weak: scammers scrape social media and family posts for nicknames and personal details. Always use an independent channel you dial."},
            ],
        },
    ],
}

CATEGORY_INDEX = {cat["id"]: cat for cat in CATEGORIES}


def get_variation(variation_id: str) -> tuple[int, dict] | None:
    for zid, items in ZONE_VARIATIONS.items():
        for item in items:
            if item["id"] == variation_id:
                return zid, item
    return None


def extras_for_zone(zone_id: int) -> dict:
    return {
        "variations": deepcopy(ZONE_VARIATIONS.get(zone_id, [])),
        "psychology": list(ZONE_PSYCHOLOGY.get(zone_id, [])),
        "safer_alternative": SAFER_ALTERNATIVES.get(zone_id, ""),
        "mastery_threshold": 70,
    }
