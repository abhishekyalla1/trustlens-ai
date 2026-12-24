# TrustLens 3.0 · Browser and developer guide

[Open the checker](https://abhishekyalla1.github.io/trustlens-ai/app/)

### Optional Cloud AI

Run a local check first. Open **Cloud AI · 3.0**, remove private details from the editable excerpt and choose **Open Puter review**. The new tab loads Puter.js and receives the approved excerpt. Choose **Sign in to Puter** if prompted, then **Generate explanation**. Signing in alone does not request a model reply. The request uses OpenAI GPT-4.1 mini through Puter and may consume your quota or incur charges. Provider data policies apply. Use fictional examples when testing.

Only the edited excerpt, language instruction and fixed prompt go into the model request. Masking is partial. The two tabs communicate using a temporary browser channel. Closing a tab cannot recall a sent request. AI output can be wrong and never changes the local rating. For blocked pop-ups, unsupported browsers or unavailable service, use **Analyze context** locally. The extension stays local. No shared API key is required.

Paste an offer, a full HTTP(S) link or an email. Use **Compare sender domain** to enter a trusted domain yourself. Subdomains are accepted at dot boundaries. A match alone cannot authenticate a sender. Links are parsed without visiting them. The checks cover shorteners, HTTP, embedded login details, IP literals and internationalized names. These are prompts for review, not fraud verdicts.

## Documents and screenshots

Choose EN, తెలుగు, हिन्दी, தமிழ் or ಕನ್ನಡ before importing. Upload one trusted PDF (up to 10 pages) or PNG, JPEG or WebP screenshot, up to 8 MB. PDF.js extracts text and Tesseract.js reads images or pages with no text. Scanned text, formatting and mixed-language recognition can be inaccurate. Verify the editor contents. Limit 30,000 UTF-16 code units. No OCR in the extension popup.

Scanner code, worker files and language packs load from jsDelivr on demand. The CDN receives ordinary network metadata. Processing happens in your browser on the public site. The local companion can also process small PDFs via loopback. Only use files you trust. Never use live credentials in a test.

## Context and privacy

Analyze context uses a compatible installed browser language model for optional English advice from masked text. Otherwise the local fallback uses nearest-neighbor matching against small synthetic examples plus rule guidance. It can miss unfamiliar phrasing. Neither changes the rule status. No claim of real-world accuracy. Masking is partial and replaces common email addresses, HTTP links and number patterns. Names and other details may remain. Clear the editor after use.

PDF and JSON downloads exclude the message, matched text, domain names and generated advice. The PDF is an image for visual reading. JSON is machine-readable.

## Developer API

Import directly from your checked-out project with Node 22 or use an ES module in a web app.

```js
import { analyze, checkURL, compareSender, summary } from './app/engine.js';
const result = analyze('hr@other.example Pay ₹500', {officialDomain:'example.org'});
console.log(summary(result)); // PAUSE and counts without excerpts
console.log(checkURL('http://example.org')); // host and reasons
console.log(compareSender('hi@jobs.example.org','example.org')); // match
```

The raw result contains domains and excerpts. Prefer summary for storage. The existing [local HTTP API](../docs/API.md) serves POST /review with a text field. GitHub Pages serves static files only. For embedding, vendor the module in your own app. Run npm test from the project root.

Typefaces are DM Sans and Fraunces, with licenses in [FONT-LICENSES.txt](FONT-LICENSES.txt).

[Student pilot](pilot.html) · [Accuracy limitations](../evaluation/README.md)
