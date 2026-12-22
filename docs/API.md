# Developer guide

## JavaScript

```js
import { analyze, summary } from './app/engine.js';
const result = analyze('Send your OTP');
console.log(result.status); // PAUSE
console.log(result.findings[0].matches[0]); // start 0, end 13, phrase "Send your OTP"
console.log(summary(result)); // omits all phrases and offsets
```

Input must contain non-whitespace text and fit 30,000 UTF-16 code units. Invalid input throws RangeError. The CLI reads stdin and exits with status 2 on input errors. Use --summary to exclude excerpts.

## PDF companion

With Python 3.12 and Node.js 22 on your PATH, run from the repository root in a virtual environment.

```sh
python -m pip install -r requirements.txt
python -m uvicorn api.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Open http://127.0.0.1:8000 and choose PDF letter. Text extraction can miss columns and image content. Inspect the editor before interpreting the report.

Docker alternative for local use:

```sh
docker build -t trustlens .
docker run --rm --memory 512m -p 127.0.0.1:8000:8000 trustlens
```

## HTTP

```sh
curl http://127.0.0.1:8000/review -H 'Content-Type: application/json' -d '{"text":"Send your OTP"}'
curl http://127.0.0.1:8000/pdf -H 'Content-Type: application/pdf' --data-binary @sample.pdf
```

POST /review returns version, status and signals. POST /pdf returns extracted text, with a limit of 2 MB, 10 pages and 30,000 UTF-16 code units. Invalid documents return 422 and oversized files return 413. GET /health returns the service name. GET /openapi.json exposes the API schema.

See the [v2 guide](../app/README.md) for browser scanning, context, privacy and integration details.
