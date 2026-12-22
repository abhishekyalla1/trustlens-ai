# Contributing

Use synthetic examples only. A useful rule change includes a triggering example, a similar benign phrase and the expected category. Explain which dialect or writing system is involved. Keep original offsets intact and keep message contents out of summary exports.

Run Node.js 22 and Python 3.12 checks from the root.

```sh
npm test
python -m pip install -r requirements-dev.txt
python -m unittest discover -s tests
python -m playwright install chromium
```

Start the [local companion](docs/API.md#pdf-companion), then run `python tests/browser.py` from another terminal. The browser test creates a synthetic demo.pdf and docs/preview.png. Include test results and limitations in a pull request.

## Student and language contributions

Start at the [student pilot](https://abhishekyalla1.github.io/trustlens-ai/app/pilot.html). Feedback is optional. The GitHub issue preview is public on submission. Only share invented examples. You can also copy the final summary to the organizer privately.

Useful first contributions include native review of Tamil or Kannada wording, fixing a missed negation with a paired positive example, and checking keyboard navigation at narrow widths. Search existing issues first. Use the [rule feedback form](https://github.com/abhishekyalla1/trustlens-ai/issues/new?template=rule.md) to describe the expected and observed outcome. For a code change, add the pair to tests/pilot.test.js, run npm test, and open a pull request describing any impact on other languages.

Keep feedback about usability separate from [detection evaluation](evaluation/README.md). Confirm a reproducible issue before changing a rule. Link a regression test to the fix.
