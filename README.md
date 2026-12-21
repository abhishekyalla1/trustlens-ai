# TrustLens AI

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

Open [the local checker](http://127.0.0.1:8080), choose English, తెలుగు or हिन्दी for a sample, then try your own text. The interface is in English. No API key or package install is needed for text checks.

| Need | Where to start |
| --- | --- |
| Check a message offline | Paste text in the local checker or load the extension |
| Review a text PDF | Start the [local companion](docs/API.md#pdf-companion) and choose **Read local PDF** |
| Share a report | **Save summary** exports categories, counts and advice without pasted text |
| Integrate checks | Use the [JS module, CLI or HTTP endpoint](docs/API.md) |
| Draft follow-up questions | On supported browsers, optionally use an installed local language model |

### Browser extension

Open Chromium’s extension manager, enable developer mode and choose **Load unpacked**. Select the **app** directory. Open the popup and paste a message. It requests no site access and never reads the active tab. Closing the popup discards the review.

### Command line

```sh
echo 'Never share your OTP. Pay ₹950 today only.' | node cli.js --summary
npm test
```

## What the result means

Six [rule groups](docs/Rules.md) look for fees, private codes, document requests, guaranteed outcomes, deadlines and chat-only contact. Some English, Hindi, Telugu and romanized phrases are covered. A rule determines the status. Optional AI only drafts questions from category names. Availability depends on the browser and installed model.

**NO_MATCH does not mean safe.** This early prototype cannot authenticate employers, inspect links, validate signatures or measure fraud probability. False positives and missed requests are possible. Test fixtures are synthetic. No field accuracy or adoption claims are made.

## Privacy

Remove personal information before pasting. The editor displays your input. The report masks some identifiers but cannot reliably redact all sensitive data. The PDF companion processes files on your machine. Use trusted documents only. Read [security notes](SECURITY.md) before running it.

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
