export const LIBRARY = [
  { title: "Bank KYC expiry", signs: ["A same-day deadline", "Asks for an OTP or PIN", "Sends you a link"],
    why: "Losing access to your money is frightening, so you act before checking.",
    do: "Hang up. Call the number printed on your card or visit the branch." },
  { title: "Courier parcel hold", signs: ["A parcel you do not expect", "A small release fee", "Asks you to install an app"],
    why: "A small amount feels too minor to question.",
    do: "Track the parcel yourself on the courier's official site." },
  { title: "Police or agency call", signs: ["Claims your ID is in a case", "Tells you to stay on the line", "Asks for secrecy or a deposit"],
    why: "Authority and isolation stop you from asking anyone for help.",
    do: "Police do not arrest you over a call or collect deposits. Hang up and tell your family." },
  { title: "UPI refund or collect request", signs: ["Money is 'coming to you'", "Asks you to approve a request", "Asks for your UPI PIN"],
    why: "Expecting money lowers suspicion.",
    do: "A UPI PIN is for paying, never for receiving. Decline the request." },
  { title: "Prize or lottery", signs: ["A contest you never entered", "A processing fee", "A limited claim window"],
    why: "Excitement and scarcity push out doubt.",
    do: "Do not pay to receive a prize. End the call." },
];

export const RESPONSE_STEPS = [
  "Money lost? Call 1930 straight away. Speed improves the chance of stopping the transfer.",
  "Call your bank on the number printed on your card and block the card or account.",
  "Change the PIN and passwords you may have exposed.",
  "Remove any app a caller asked you to install.",
  "Save call logs, messages, numbers and transaction IDs.",
  "Report at cybercrime.gov.in. Report suspicious calls on sancharsaathi.gov.in.",
  "Tell someone you trust. Being targeted is not your fault.",
];

export const QUIZ = [
  { q: "A caller says your account closes in 10 minutes unless you share an OTP.",
    options: ["Share it quickly", "Hang up and call your bank yourself", "Ask for 5 more minutes"], answer: 1,
    why: "A deadline plus a request for a code is the classic pattern." },
  { q: "You are asked to enter your UPI PIN to receive a refund.",
    options: ["Enter it", "Decline the request", "Enter it for small amounts only"], answer: 1,
    why: "A PIN authorises money leaving your account." },
  { q: "An 'officer' on a video call says you are under digital arrest.",
    options: ["Stay on the call", "Pay the deposit", "Disconnect and tell family"], answer: 2,
    why: "There is no arrest over a video call." },
  { q: "A courier asks you to install a screen-sharing app to fix your address.",
    options: ["Install it", "Refuse and check the official site", "Install, then delete later"], answer: 1,
    why: "Screen sharing lets the caller see your codes." },
  { q: "You won a prize from a draw you never entered. There is a small fee.",
    options: ["Pay, it is small", "Ask them to deduct it from the prize and share your account", "End the call"], answer: 2,
    why: "Real prizes you never entered do not exist." },
  { q: "The caller already knows your name and part of your phone number.",
    options: ["This proves they are genuine", "Still verify independently", "Share the rest"], answer: 1,
    why: "Leaked details are easy to get and prove nothing." },
  { q: "A caller says: 'Do not tell anyone, it is confidential.'",
    options: ["Keep it secret", "Treat it as a warning sign", "Tell them you agree"], answer: 1,
    why: "Secrecy keeps you away from people who would stop you." },
];

/** The same question for everyone on a given day. */
export const dailyIndex = (date = new Date()) =>
  Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000) % QUIZ.length;
