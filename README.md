# Scholarship Finder & Application Tracker

A web platform that helps Queen's engineering students find scholarships they are eligible for and keep track of every application in one place. Built by the ESSDev Scholarship Finder team (2026 to 2027), the software development team of the Engineering Society at Queen's University.

**Status:** M1 is partly done. The React site runs in Docker, and the repo has a draft scholarship schema plus 5 internal Queen’s sample awards. The FastAPI backend, MongoDB, seed command, and matching rules are not in the repo yet, so Discover cannot show those awards.

## Why this exists

Scholarship information is scattered across university pages, government portals, foundations, and databases. Students spend hours working out which awards they actually qualify for, and then lose track of deadlines, required documents, and renewals. Some students simply never find awards they would have won.

Scholarship Finder brings the listings together, matches them to each student's profile, and tracks the whole process. Students still apply on the official provider's website, so we never replace or store sensitive application data.

## What it does

* **Discover:** a database of verified scholarships from official, open, and permission based sources, with Queen's University scholarships and awards at the core. Every listing shows where it came from and when it was last verified.
* **Match:** rule-based recommendations with a plain language explanation of why a scholarship fits, why a student does not qualify, or why a criterion still needs review.
* **Track:** save scholarships, follow application statuses from Saved to Awarded, keep document checklists, and get reminders for deadlines and renewals.
* **Trust:** dead link checks, automatic archiving after deadlines, a "report outdated listing" option, and admin review before submitted listings go live.

## How matching works

1. **Hard filters.** Rules remove anything the student cannot qualify for, such as the wrong year of study, program, or faculty.
2. **Unknown criteria stay unknown.** If the student profile or the award is missing a required fact, the result is "needs review", not a guess.
3. **Clear reasons.** Each result explains the match. Preferences can affect ranking, but they are not treated as mandatory requirements.

## Data principles

* We prefer official APIs, open data, and sources that give us explicit permission.
* We do not scrape sites whose terms forbid it.
* We store a concise listing and link back to the official application page instead of copying whole websites.
* Accuracy and current deadlines matter more than the size of the database.
* The current Queen’s sample awards are for internal development only. Do not publish them or deploy live scraping without reuse permission.
* Unknown amounts, deadlines, and criteria stay empty. Do not invent them.

## Tech stack

* **Frontend:** React with JavaScript, Vite, Tailwind, and React Router
* **Backend:** Python with FastAPI (planned; not in the repo yet)
* **Database:** MongoDB with PyMongo (planned; not in the repo yet)
* **Data:** Pydantic schema, JSON sample awards, and validation scripts
* **Matching:** Python eligibility rules (planned; not in the repo yet)
* **Infrastructure:** Docker Compose for local development. CI and hosting are still to be set up.

## What is in the repo now

* `frontend/` — React app with Dashboard, Discover, Matches, Tracker, and Profile pages
* `scholarship.py`, `scholarship.schema.json`, `SCHOLARSHIP_SCHEMA.md` — draft shared schema
* `queens_sample.json` — 5 internal Queen’s sample awards
* `validate_dataset.py`, `test_scholarship_schema.py` — validation and schema tests
* `docker-compose.yml` — starts the frontend only
* `docs/setup.md` — Docker setup and checks
* `docs/frontend.md` — frontend development notes

The schema notes still point at `schema/`, `data/`, and `scripts/`. Those folders are not in the repo yet, so the validator and tests cannot be run with the paths written in those files.

## Getting started

Install Git and Docker Desktop. On Windows, use the WSL2 backend. Then from the repo root:

```powershell
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). You should see the Scholarship Finder layout and the Dashboard page. Discover will say scholarships could not be loaded until the API is running at `http://localhost:8000`. That is expected with the current setup.

Full Docker checks are in [docs/setup.md](docs/setup.md). Frontend work without Docker is in [docs/frontend.md](docs/frontend.md).

Never commit a `.env` file or real API keys. The frontend reads `VITE_API_BASE_URL`, which defaults to `http://localhost:8000`.

## Current pages

* `/dashboard` — placeholder summary
* `/discover` — scholarship list; calls `GET /scholarships`
* `/matches` — placeholder
* `/tracker` — placeholder
* `/profile` — placeholder

## Still needed for M1

M1 is done when a clean clone can start the stack, the database health check passes, and Discover shows the 3 to 5 sample award names.

* FastAPI with `GET /health` and `GET /scholarships`
* MongoDB in Docker Compose, plus a repeatable seed command
* Schema, sample data, and tests moved to the paths the validator expects
* Discover updated to read the real sample fields, including award name and institution
* Extraction notes for the sample awards
* Fictional profiles and program/year matching rules
* README and basic CI kept in sync with the working stack

## Contributing

We work in small pull requests. Pick a task from Linear, create a branch, open a pull request, and get one review before merging.

## Roadmap

* **M1 Foundation:** local demo with 3 to 5 Queen’s sample awards shown through MongoDB, FastAPI, and React
* **M2 Break prototype:** one independent piece per developer, using 20 to 30 sample awards
* **M3 Integration:** fictional profile, sample awards, and explained matches in one local demo
* **M4 Core platform:** profiles, discovery, and approved ingestion
* **M5 Rule-based matching:** ranked recommendations with reasons
* **M6 Tracker:** saved awards, statuses, checklists, and deadlines
* **M7 Beta:** deployment, pilot, and fixes
* **M8 Launch:** release and handover

Launch target: about 100 verified scholarships from approved sources, search and filters, profiles, explainable matching, and application tracking. Students apply on the official provider sites.
