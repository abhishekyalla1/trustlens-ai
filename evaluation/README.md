# What does a warning actually tell us?

TrustLens looks for specific requests in messages. It cannot reliably identify a fraudulent employer from a job ad. **313 of 352 ads labelled fraudulent had no warning** in this exploratory check. A clean report must never be treated as proof of authenticity.

## Method

Source: [public fake_job_postings.csv mirror](https://github.com/fraserg1/fraud-job-detection/blob/main/fake_job_postings.csv), Git blob `c4b0b7f86c3ebe73a3746cee4eeb53db2fa3a7af`. The repository contains no copied ads. The runner uses the provided fraudulent column as a reference without independently verifying the labels.

We took the first and last 1,000 job IDs, joined title, description, requirements and benefits, and ran the JavaScript rules without a reference domain. No field was clipped. For this diagnostic only, PAUSE and REVIEW both count as alerts. NO_MATCH counts as no alert. The original rules and 2.1 rules produced the same totals.

| Job IDs | Alert on fraud | Alert on legitimate | Missed fraud | No alert on legitimate |
| --- | ---: | ---: | ---: | ---: |
| 1–1000 | 0 | 31 | 24 | 945 |
| 16881–17880 | 39 | 33 | 289 | 639 |
| Total | 39 | 64 | 313 | 1584 |

Recall was 39/352 (11.1%). Precision was 39/103 (37.9%). Accuracy was 1623/2000 (81.2%). Always predicting no fraud would score 82.4% accuracy. The slices have different label mixes and were inspected during development. They are neither random nor independent validation. This test says little about regional-language chat, OCR quality, user experience or the optional context model.

## Reproduce

With Node 22 and Python 3.12, download the linked CSV separately. From the repository root, run:

```sh
python evaluation/evaluate.py /path/to/fake_job_postings.csv
git show v2.0.0:app/engine.js > baseline.mjs
python evaluation/evaluate.py /path/to/fake_job_postings.csv baseline.mjs
```

The script checks the two ID ranges and prints counts only. Keep the dataset outside the repository. A missing or malformed row should stop the run.

## Next evidence needed

Evaluate direct recruitment messages separately. Ask consenting adults to provide fictionalized examples with all identifying details removed. Have two reviewers independently assign the expected request types, resolve disagreements and split by source before changing rules. Report both missed requests and incorrect flags per language. Never use pilot comprehension ratings as a detection accuracy score.
