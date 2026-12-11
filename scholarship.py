"""Shared scholarship schema (v0.1.0).

Single source of truth for the data pipeline, MongoDB, backend, frontend and
matching system. Export JSON Schema for non-Python consumers with:

    python scripts/validate_dataset.py --emit-schema

Conventions (see docs/SCHOLARSHIP_SCHEMA.md):
  * Every field is REQUIRED to be present. Unknown / not-stated is written as
    an explicit ``null`` -- never "", "N/A", "TBD", 0, or a guess.
  * Collections (requirements, preferences, ...) use ``[]`` for "none stated".
  * Mandatory requirements and preferences live in separate lists.
  * Recurring deadlines (month/day) and confirmed dates (full date) are
    separate objects.
"""
from __future__ import annotations

import calendar
from datetime import date
from enum import Enum
from typing import Annotated, Literal, Optional, Union

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl,
    model_validator,
)

SCHEMA_VERSION = "0.1.0"

# --------------------------------------------------------------------------
# Shared helpers
# --------------------------------------------------------------------------
_PLACEHOLDERS = {
    "n/a", "na", "tbd", "tba", "unknown", "none", "null", "nil", "-", "--",
    "?", "not available", "not stated", "not specified", "unspecified",
}


def _reject_placeholder(value: str) -> str:
    if value.strip().lower() in _PLACEHOLDERS:
        raise ValueError(
            f"placeholder text {value!r} is not allowed; use null for unknown values"
        )
    return value


# Non-empty text that is not a placeholder for "unknown".
Text = Annotated[str, Field(min_length=1), AfterValidator(_reject_placeholder)]
# "YYYY" or "YYYY-MM" (source pages sometimes give only a year).
YearMonth = Annotated[str, Field(pattern=r"^\d{4}(-(0[1-9]|1[0-2]))?$")]
Slug = Annotated[str, Field(pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$", max_length=100)]


class StrictModel(BaseModel):
    """Unknown keys are errors, so schema drift is caught early."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


# --------------------------------------------------------------------------
# Amount
# --------------------------------------------------------------------------
class Amount(StrictModel):
    status: Literal["fixed", "range", "variable", "unknown"]
    currency: Literal["CAD"]
    value: Optional[float] = Field(ge=0)
    min_value: Optional[float] = Field(ge=0)
    max_value: Optional[float] = Field(ge=0)
    notes: Optional[Text]

    @model_validator(mode="after")
    def _check(self) -> "Amount":
        nums = (self.value, self.min_value, self.max_value)
        if self.status == "fixed":
            if self.value is None or self.min_value is not None or self.max_value is not None:
                raise ValueError("status=fixed requires value only")
        elif self.status == "range":
            if self.min_value is None or self.max_value is None or self.value is not None:
                raise ValueError("status=range requires min_value and max_value only")
            if self.min_value > self.max_value:
                raise ValueError("min_value must be <= max_value")
        elif any(n is not None for n in nums):  # variable / unknown
            raise ValueError(f"status={self.status} must not carry numeric values")
        return self


# --------------------------------------------------------------------------
# Eligibility: machine-readable criteria
# --------------------------------------------------------------------------
class CriterionField(str, Enum):
    faculty_or_school = "faculty_or_school"
    degree = "degree"
    program = "program"
    year_entering = "year_entering"  # student is ENTERING year N (or "final")
    year_enrolled = "year_enrolled"  # student is currently IN year N
    cumulative_average_min_percent = "cumulative_average_min_percent"
    class_rank_top_percent = "class_rank_top_percent"
    academic_standing = "academic_standing"
    involvement = "involvement"
    home_region = "home_region"  # e.g. address on admission
    financial_need = "financial_need"
    prior_awards = "prior_awards"
    received_this_award_before = "received_this_award_before"
    other = "other"


class Operator(str, Enum):
    eq = "eq"
    in_ = "in"
    not_in = "not_in"
    gte = "gte"
    lte = "lte"
    between = "between"
    # Value is a free-text descriptor a human (or later an NLP step) interprets.
    qualitative = "qualitative"


Scalar = Union[bool, int, float, str]
CriterionValue = Union[bool, int, float, str, list[Union[int, float, str]]]


class Criterion(StrictModel):
    field: CriterionField
    operator: Operator
    value: CriterionValue
    description: Text  # plain-language paraphrase, shown in the UI

    @model_validator(mode="after")
    def _check_value_shape(self) -> "Criterion":
        op, v = self.operator, self.value
        is_list = isinstance(v, list)
        is_num = isinstance(v, (int, float)) and not isinstance(v, bool)
        if op in (Operator.in_, Operator.not_in):
            if not is_list or not v:
                raise ValueError(f"operator {op.value} needs a non-empty list")
        elif op == Operator.between:
            if not is_list or len(v) != 2 or not all(
                isinstance(x, (int, float)) and not isinstance(x, bool) for x in v
            ) or v[0] > v[1]:
                raise ValueError("operator between needs [low, high] numbers")
        elif op in (Operator.gte, Operator.lte):
            if not is_num:
                raise ValueError(f"operator {op.value} needs a number")
        elif op == Operator.qualitative:
            if not isinstance(v, str) or not v.strip():
                raise ValueError("operator qualitative needs a non-empty string")
        elif op == Operator.eq and is_list:
            raise ValueError("operator eq needs a scalar value")
        if isinstance(v, str):
            _reject_placeholder(v)
        return self


class Eligibility(StrictModel):
    # MUST be met to be eligible.
    requirements: list[Criterion]
    # Improve chances / used for ranking only; never exclude a student.
    preferences: list[Criterion]


# --------------------------------------------------------------------------
# Selection (how winners are chosen) - separate from eligibility
# --------------------------------------------------------------------------
class Selection(StrictModel):
    criteria: list[Text]  # what the committee weighs (not pass/fail)
    tiebreakers: list[Criterion]
    committee: Optional[Text]
    notes: Optional[Text]


# --------------------------------------------------------------------------
# Application + deadlines
# --------------------------------------------------------------------------
class MaterialType(str, Enum):
    letter_of_application = "letter_of_application"
    resume = "resume"
    reference_letter = "reference_letter"
    endorsement_letter = "endorsement_letter"
    written_submission = "written_submission"
    other = "other"


class Material(StrictModel):
    type: MaterialType
    count: Optional[int] = Field(ge=1)
    description: Optional[Text]


class RecurringDeadline(StrictModel):
    """A date that repeats yearly per the source. NOT a confirmed date."""

    frequency: Literal["annual"]
    month: int = Field(ge=1, le=12)
    day: int = Field(ge=1, le=31)

    @model_validator(mode="after")
    def _valid_day(self) -> "RecurringDeadline":
        # 2000 is a leap year, so Feb 29 is tolerated.
        if self.day > calendar.monthrange(2000, self.month)[1]:
            raise ValueError(f"day {self.day} invalid for month {self.month}")
        return self


class ConfirmedDeadline(StrictModel):
    """A specific dated deadline someone confirmed for a given cycle."""

    deadline_date: date
    confirmed_on: date
    source_url: HttpUrl

    @model_validator(mode="after")
    def _order(self) -> "ConfirmedDeadline":
        if self.confirmed_on > self.deadline_date:
            raise ValueError("confirmed_on cannot be after deadline_date")
        return self


class Deadline(StrictModel):
    # Both null == deadline unknown.
    recurring: Optional[RecurringDeadline]
    confirmed: Optional[ConfirmedDeadline]
    notes: Optional[Text]


class Application(StrictModel):
    required: Optional[bool]
    materials: Optional[list[Material]]  # null = not stated; [] = none needed
    submit_to: Optional[Text]
    deadline: Deadline
    notes: Optional[Text]


# --------------------------------------------------------------------------
# Provenance, verification, usage rights
# --------------------------------------------------------------------------
class Source(StrictModel):
    url: HttpUrl
    title: Text
    role: Literal["official_listing", "official_supporting", "secondary"]
    retrieved_on: date


class Verification(StrictModel):
    status: Literal["unverified", "extracted_pending_review", "verified", "outdated"]
    verified_on: Optional[date]
    verified_by: Optional[Text]
    notes: Optional[Text]

    @model_validator(mode="after")
    def _check(self) -> "Verification":
        if self.status == "verified" and (self.verified_on is None or self.verified_by is None):
            raise ValueError("status=verified requires verified_on and verified_by")
        if self.status != "verified" and (self.verified_on or self.verified_by):
            raise ValueError("verified_on/verified_by only allowed when status=verified")
        return self


class DataUse(StrictModel):
    internal_only: bool
    reuse_permission: Literal["not_established", "granted", "denied"]
    notes: Optional[Text]

    @model_validator(mode="after")
    def _check(self) -> "DataUse":
        if self.reuse_permission != "granted" and not self.internal_only:
            raise ValueError("internal_only must be true unless reuse_permission=granted")
        return self


# --------------------------------------------------------------------------
# Scholarship record
# --------------------------------------------------------------------------
class ScholarshipRecord(StrictModel):
    schema_version: Literal["0.1.0"]
    id: Slug  # stable slug; use as MongoDB _id
    name: Text
    institution: Text
    description: Optional[Text]
    established: Optional[YearMonth]
    last_revised: Optional[YearMonth]
    established_by: Optional[Text]
    amount: Amount
    number_of_awards: Optional[int] = Field(ge=1)
    renewable: Optional[bool]
    eligibility: Eligibility
    selection: Selection
    application: Application
    additional_benefits: list[Text]
    sources: list[Source] = Field(min_length=1)
    verification: Verification
    data_use: DataUse
    record_updated_on: date

    @model_validator(mode="after")
    def _check(self) -> "ScholarshipRecord":
        if not any(s.role == "official_listing" for s in self.sources):
            raise ValueError("at least one source must have role=official_listing")
        return self


def load_records(raw: list[dict]) -> list[ScholarshipRecord]:
    """Validate a list of raw dicts (e.g. parsed JSON). Also checks unique ids."""
    records = [ScholarshipRecord.model_validate(r) for r in raw]
    ids = [r.id for r in records]
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        raise ValueError(f"duplicate ids: {sorted(dupes)}")
    return records
