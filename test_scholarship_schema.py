import copy
import json
import sys
from pathlib import Path

import pytest
from pydantic import ValidationError

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from schema.scholarship import ScholarshipRecord, load_records  # noqa: E402

RAW = json.loads((ROOT / "data" / "queens_sample.json").read_text())


def rec(i=0):
    return copy.deepcopy(RAW[i])


def test_sample_dataset_is_valid_and_sized():
    records = load_records(RAW)
    assert 3 <= len(records) <= 5
    assert all(r.data_use.internal_only for r in records)


def test_sample_names_are_the_expected_awards():
    names = {r.name for r in load_records(RAW)}
    assert names == {
        "McLean Family Award in Student Design", "Expo '86 Award",
        "ConeTec Geotechnical Award", "Frank B. Lee Memorial Scholarship in Engineering",
        "Lawrence M. Hunter Memorial Award",
    }


def test_unknown_amount_has_no_numbers():
    for r in load_records(RAW):
        assert r.amount.status == "unknown" and r.amount.value is None


def test_no_confirmed_dates_invented():
    for r in load_records(RAW):
        assert r.application.deadline.confirmed is None
        assert r.application.deadline.recurring is not None


def test_missing_field_is_rejected_not_defaulted():
    d = rec(); del d["established_by"]
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


@pytest.mark.parametrize("bad", ["N/A", "TBD", "unknown", "", "  "])
def test_placeholder_text_rejected(bad):
    d = rec(); d["established_by"] = bad
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_unknown_key_rejected():
    d = rec(); d["gpa_cutoff"] = 3.0
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_unknown_amount_cannot_carry_value():
    d = rec(); d["amount"]["value"] = 1000
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_fixed_amount_requires_value():
    d = rec(); d["amount"]["status"] = "fixed"
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_invalid_recurring_day():
    d = rec(); d["application"]["deadline"]["recurring"].update(month=4, day=31)
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_confirmed_deadline_valid_and_ordering():
    d = rec()
    d["application"]["deadline"]["confirmed"] = {
        "deadline_date": "2027-03-31", "confirmed_on": "2026-12-09",
        "source_url": "https://www.queensu.ca/registrar/"}
    ScholarshipRecord.model_validate(d)
    d["application"]["deadline"]["confirmed"]["confirmed_on"] = "2027-04-01"
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_criterion_operator_value_shapes():
    d = rec()
    d["eligibility"]["requirements"][0].update(operator="in", value="Smith Engineering")
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)
    d = rec()
    d["eligibility"]["requirements"][2].update(operator="gte", value="65")
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_verified_requires_who_and_when():
    d = rec(); d["verification"]["status"] = "verified"
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)
    d["verification"].update(verified_on="2026-12-09", verified_by="Charlie")
    ScholarshipRecord.model_validate(d)


def test_reuse_must_stay_internal_until_granted():
    d = rec(); d["data_use"]["internal_only"] = False
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_needs_official_source():
    d = rec(); d["sources"][0]["role"] = "secondary"
    with pytest.raises(ValidationError):
        ScholarshipRecord.model_validate(d)


def test_duplicate_ids_rejected():
    with pytest.raises(ValueError):
        load_records([RAW[0], RAW[0]])


def test_requirements_and_preferences_are_separate():
    mclean = next(r for r in load_records(RAW) if "McLean" in r.name)
    assert len(mclean.eligibility.requirements) == 4
    assert len(mclean.eligibility.preferences) == 2
