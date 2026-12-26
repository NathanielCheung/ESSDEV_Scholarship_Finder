"""Validate scholarship JSON files against the shared Pydantic schema.

Usage (from the repo root):
    python scripts/validate_dataset.py data/queens_sample.json
    python scripts/validate_dataset.py --emit-schema   # writes schema/scholarship.schema.json
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from pydantic import ValidationError, TypeAdapter  # noqa: E402
from schema.scholarship import ScholarshipRecord, load_records  # noqa: E402


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("files", nargs="*", type=Path)
    p.add_argument("--emit-schema", action="store_true")
    args = p.parse_args()

    if args.emit_schema:
        out = ROOT / "schema" / "scholarship.schema.json"
        out.write_text(json.dumps(ScholarshipRecord.model_json_schema(), indent=2) + "\n")
        print(f"wrote {out}")
        if not args.files:
            return 0

    if not args.files:
        p.error("give at least one JSON file")

    failed = False
    for path in args.files:
        try:
            records = load_records(json.loads(path.read_text()))
            print(f"OK   {path}: {len(records)} records valid")
        except (ValidationError, ValueError) as exc:
            failed = True
            print(f"FAIL {path}:\n{exc}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
