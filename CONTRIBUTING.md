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
