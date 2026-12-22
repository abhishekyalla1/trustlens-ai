"""Read a local copy of fake_job_postings.csv. Print aggregate counts only."""
import csv, re
import json
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
with open(sys.argv[1], encoding="utf-8-sig", newline="") as f:
    # Some copies have unquoted line breaks in benefits. Join continuations
    # and verify every record against the expected ID and 18-column schema.
    records = re.split(r"\n(?=\d+,)", f.read())
    rows = csv.DictReader(line.replace("\n"," ") for line in records)
    selected = {int(row["job_id"]):row for row in rows if row["job_id"].isdigit()}
    sample = []
    for expected in list(range(1,1001))+list(range(16881,17881)):
        row = selected[expected]
        if None in row or int(row["job_id"]) != expected or row["fraudulent"] not in {"0", "1"}:
            raise ValueError("Expected unmodified job IDs 1–1000 and 16881–17880 and binary labels")
        message = "\n".join(row[key] for key in ("title", "description", "requirements", "benefits"))
        sample.append([int(row["fraudulent"]), message])
program = """
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const {analyze} = await import(pathToFileURL(process.argv[1]));
const groups = [{tp:0,fp:0,tn:0,fn:0,clipped:0}, {tp:0,fp:0,tn:0,fn:0,clipped:0}];
let i=0;
for (const [label,text] of JSON.parse(fs.readFileSync(0,'utf8'))) {
  const counts = groups[i++<1000 ? 0:1];
  if (text.length>30000) counts.clipped++;
  const flag=analyze(text.slice(0,30000)).status !== 'NO_MATCH';
  counts[label ? (flag?'tp':'fn') : (flag?'fp':'tn')]++;
}
console.log(JSON.stringify(groups));
"""
engine = sys.argv[2] if len(sys.argv)>2 else root / "app/engine.js"
subprocess.run(["node", "--input-type=module", "-e", program, str(engine)],
               input=json.dumps(sample),text=True,check=True)
