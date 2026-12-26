# Shared Scholarship Schema (v0.1.0, draft for team sign-off)

Source of truth: `schema/scholarship.py` (Pydantic v2). A generated JSON Schema for
non-Python consumers is at `schema/scholarship.schema.json`
(`python scripts/validate_dataset.py --emit-schema`). Sample data: `data/queens_sample.json`.

> **Status:** proposal. Needs agreement from Darcy, Dush, Arjun and Yash (see "To confirm" at the end).
> **Data use:** sample records are for internal development only until reuse permission is established
> (enforced per record by `data_use`).

## Principles

1. **Unknown is `null`, never invented.** Every field must be *present*. If the source does not state it, write `null`.
   Placeholders like `""`, `"N/A"`, `"TBD"`, `0` are rejected by validation.
2. **Collections:** `[]` means "nothing stated on the source" (matcher treats it as no constraint).
   The one exception is `application.materials`: `null` = not stated, `[]` = source says nothing is needed.
3. **Requirements vs preferences are separate lists.** Requirements exclude; preferences only rank.
4. **Eligibility vs selection are separate.** `eligibility` = pass/fail facts. `selection.criteria` = what the committee weighs.
5. **Recurring vs confirmed deadlines are separate objects.** "By March 31" on a page is a *recurring* pattern;
   `confirmed` is only filled when someone confirms a dated cycle.
6. **Every record carries provenance** (`sources`), a `verification` state and `data_use` rights.
7. `extra="forbid"`: unknown keys fail validation, so schema drift is caught in CI.

## Record layout

| Field | Type | Notes |
|---|---|---|
| `schema_version` | `"0.1.0"` | bump on breaking change |
| `id` | slug | stable; use as MongoDB `_id` |
| `name`, `institution` | text | required values |
| `description` | text \| null | short paraphrase |
| `established`, `last_revised` | `YYYY` / `YYYY-MM` \| null | |
| `established_by` | text \| null | donor / founder as stated |
| `amount` | object | `status`: `fixed` / `range` / `variable` / `unknown`; numeric fields only when status allows; currency CAD |
| `number_of_awards`, `renewable` | int / bool \| null | |
| `eligibility.requirements[]` | Criterion | mandatory |
| `eligibility.preferences[]` | Criterion | ranking only |
| `selection` | object | `criteria[]`, `tiebreakers[]` (Criterion), `committee`, `notes` |
| `application` | object | `required`, `materials[]` (type, count, description), `submit_to`, `deadline`, `notes` |
| `application.deadline` | object | `recurring` {frequency:"annual", month, day} \| null, `confirmed` {deadline_date, confirmed_on, source_url} \| null, `notes`. Both null = unknown |
| `additional_benefits[]` | text | e.g. interview opportunities |
| `sources[]` | object | `url`, `title`, `role` (`official_listing` required at least once), `retrieved_on` |
| `verification` | object | `status`: `unverified` / `extracted_pending_review` / `verified` / `outdated`; `verified` requires `verified_on` + `verified_by` |
| `data_use` | object | `internal_only`, `reuse_permission` (`not_established`/`granted`/`denied`); must be internal unless granted |
| `record_updated_on` | date | |

### Criterion (machine-readable eligibility rule)

`{ field, operator, value, description }`

* `field`: `faculty_or_school`, `degree`, `program`, `year_entering`, `year_enrolled`, `cumulative_average_min_percent`,
  `class_rank_top_percent`, `academic_standing`, `involvement`, `home_region`, `financial_need`, `prior_awards`,
  `received_this_award_before`, `other`. Extend this enum via PR as new awards need it.
* `operator`: `eq`, `in`, `not_in`, `gte`, `lte`, `between`, `qualitative`. Value shape is validated per operator.
* `qualitative` is for rules that cannot be evaluated automatically (e.g. "outstanding humanitarian contributions").
  The matcher should return **"needs review"** for these, not pass or fail.
* `year_entering` with `qualitative` + `"final year"` covers non-numeric years.
* `description` is the plain-language text for the UI.

### Matching guidance

* A missing student attribute yields **unknown**, not fail.
* Any failed requirement → ineligible. Any unknown/qualitative requirement → "possible / needs review".
* Preferences and `selection.tiebreakers` only affect ranking.

### MongoDB

Import the file as-is (`mongoimport --jsonArray`, mapping `id` → `_id` in the loader). Suggested indexes:
`eligibility.requirements.field`, `application.deadline.recurring.month`, `verification.status`.

## Sample dataset notes

Five awards from the official Queen's "Scholarships & Awards" page (retrieved 2026-12-08):
McLean Family Award in Student Design, Expo '86 Award, ConeTec Geotechnical Award,
Frank B. Lee Memorial Scholarship in Engineering, Lawrence M. Hunter Memorial Award.

* None of the five states an amount on the page → `amount.status = "unknown"`.
* All deadlines are recurring month/day patterns; **none are confirmed** for a specific cycle.
* Records are `extracted_pending_review`: someone should compare each against the live page and flip to `verified`.
* Gaps left as `null`: Expo '86 founder/date and application materials; McLean and Hunter selection committee.

## To confirm with the team

1. Is `null`/`[]` semantics (above) acceptable for the pipeline, backend and matcher?
2. Is the `CriterionField` vocabulary enough for matching, or does the matcher need extra fields (e.g. citizenship, gender)?
3. Should `amount` support multi-year awards (e.g. "$X x 2 years")? Not needed for these five.
4. Should `id` be the MongoDB `_id`, or kept separate?
5. Frontend: OK to consume `scholarship.schema.json` for TypeScript types?
