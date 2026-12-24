# TrustLens AI 3.0

[Student pilot](https://abhishekyalla1.github.io/trustlens-ai/app/pilot.html) · [Evaluation and limitations](evaluation/README.md) · [Contribute a language example](CONTRIBUTING.md)

### Optional Cloud AI

Run a local check first. Open **Cloud AI · 3.0**, remove private details from the editable excerpt and choose **Open Puter review**. The new tab loads Puter.js and receives the approved excerpt. Choose **Sign in to Puter** if prompted, then **Generate explanation**. Signing in alone does not request a model reply. If the popup is blocked, open the checker in a regular browser and allow popups for this site. The request uses OpenAI GPT-4.1 mini through Puter and may consume your quota or incur charges. Provider data policies apply. Use fictional examples when testing.

Only the edited excerpt, language instruction and fixed prompt go into the model request. Masking is partial. The two tabs communicate using a temporary browser channel. Closing a tab cannot recall a sent request. AI output can be wrong and never changes the local rating. For blocked pop-ups, unsupported browsers or unavailable service, use **Analyze context** locally. The extension stays local. No shared API key is required.

**Use this to review requests, not to verify a vacancy.** In a nonrandom sample of 2,000 job ads, 313 of 352 fraud-labelled ads had no alert. Check employers independently even when the report is empty.

[**Try the live checker**](https://abhishekyalla1.github.io/trustlens-ai/app/) · [V3 user guide and JS API](app/README.md)

Choose English, తెలుగు, हिन्दी, தமிழ் or ಕನ್ನಡ, then paste a message or import a PDF or screenshot. Switch themes in the header. Compare a sender with an independently sourced domain. Export a PDF or JSON report without the original message.

**Check a job offer before replying.** TrustLens highlights the exact phrases behind a warning and gives you a question or action to follow up on. Text checks run locally in a browser, a Chromium popup or Node.js.

[Quick start](#quick-start) · [Rules](docs/Rules.md) · [Architecture](docs/Architecture.md) · [Developer guide](docs/API.md) · [Contribute](CONTRIBUTING.md) · [CI](../../actions)

> **Try this** — “No registration fee. Pay ₹950 for your ID within 30 minutes.”
>
> **PAUSE** · Payment request and time pressure. The disclaimer applies to the registration fee. The later payment still needs review.

## Quick start

Download the source or clone this repository. Run these commands from the project root with Python 3.12 and Node.js 22.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory app
```

Open [the local checker](http://127.0.0.1:8080), choose English, తెలుగు, हिन्दी, தமிழ் or ಕನ್ನಡ for a sample, then try your own text. The interface supports all five languages. No API key or package install is needed for text checks.

| Need | Where to start |
| --- | --- |
| Check a message offline | Paste text in the local checker or load the extension |
| Review a text PDF | Choose **PDF letter** or **Screenshot** in the web app. Scanners require network access to load libraries. |
| Share a report | Download PDF or JSON with counts and advice |
| Integrate checks | Use the [JS module, CLI or HTTP endpoint](docs/API.md) |
| Draft follow-up questions | Analyze context with an available on-device model or local example matching |

### Browser extension

Open Chromium’s extension manager, enable developer mode and choose **Load unpacked**. Select the **app** directory. Open the popup with the toolbar icon or Alt+Shift+L when available. Paste a message and press Ctrl+Enter or Cmd+Enter. The arrow opens an empty full tab without copying private text. It requests no site access and never reads the active tab. Closing the popup discards the review.

### Command line

```sh
echo 'Never share your OTP. Pay ₹950 today only.' | node cli.js --summary
npm test
```

## What the result means

Nine [rule groups](docs/Rules.md) look for fees, private codes, document requests, guaranteed outcomes, deadlines, chat-only contact, money or parcel forwarding, suspicious URL structure and unexpected sender domains. Some English, Hindi, Telugu and romanized phrases are covered. A rule determines the status. Optional browser AI analyzes up to 2,200 characters of masked text. A small local nearest-neighbor model and rules provide fallback guidance. Availability depends on the browser and installed model.

**NO_MATCH does not mean safe.** This early prototype cannot authenticate employers, inspect remote websites, validate signatures or measure fraud probability. False positives and missed requests are possible. The pilot uses fictional examples. Real student feedback is separate from automated checks.

## Privacy

Remove personal information before pasting. The editor displays your input. The report masks some identifiers but cannot reliably redact all sensitive data. The public site processes documents locally after fetching scanner libraries and language data from jsDelivr. The local companion can extract PDF text on loopback. Use trusted documents only. Read [security notes](SECURITY.md) before running it.

## Project guide

| Directory | Purpose |
| --- | --- |
| [app](app) | Standalone UI, extension manifest and shared rule engine |
| [api](api) | Local PDF and review endpoints |
| [tests](tests) | JS, Python and browser checks |
| [docs](docs) | Design, usage, project goals and limitations |
| [.github](.github) | CI and contribution templates |

[Roadmap](docs/PRD.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

Built by Abhishek Yalla with AI-assisted development. TrustLens expands on the author's [OfferLens](https://github.com/abhishekyalla1/portal-dev) idea.
