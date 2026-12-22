# Reading a report

| Code | Example | Result if alone |
| --- | --- | --- |
| fee | Pay ₹950 | PAUSE |
| secret | Send your OTP | PAUSE |
| identity | Upload your passport | REVIEW |
| promise | Guaranteed placement | REVIEW |
| pressure | Within 20 minutes | REVIEW |
| channel | WhatsApp only | REVIEW |
| link | HTTP link or shortener | REVIEW |
| sender | Domain differs from supplied reference | REVIEW |

A single fee or secret match takes precedence. Repeated matches are counted within a category. NO_MATCH means none of the selected phrases matched. A legitimate message may contain a warning sign, and a fraudulent one may contain none.

The engine preserves JavaScript UTF-16 positions across newline and space normalization. A short context filter suppresses common disclaimers such as “Never share your OTP”. It can miss long negations, quotations, unusual spellings, mixed scripts and obfuscated requests. Hindi and Telugu coverage is limited to a small phrase list. All patterns are visible in [engine.js](../app/engine.js).

See the [v2 guide](../app/README.md) for browser scanning, context, privacy and integration details.
