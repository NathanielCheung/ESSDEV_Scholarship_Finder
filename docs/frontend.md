# Frontend guide

The frontend is a React app written in JavaScript, built with Vite and styled with Tailwind CSS v4. Routing uses React Router. To run the whole site in Docker, follow [setup.md](setup.md). This page covers working on the frontend itself.

## Run it with hot reload (no Docker)

Docker rebuilds the whole image on every change, which is slow while you are writing UI. For day-to-day frontend work, run the Vite dev server instead. You need Node.js 22 or newer.

```powershell
cd frontend
npm ci
copy .env.example .env      # macOS/Linux: cp .env.example .env
npm run dev
```

Open the URL Vite prints, usually [http://localhost:5173](http://localhost:5173). Saving a file updates the page right away.

If `npm` fails in PowerShell with "running scripts is disabled on this system", run this once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Before opening a pull request, check that the production build still works with `npm run build`, and that the Docker setup still runs with `docker compose up --build` from the repo root.

## Folder structure

```
frontend/
  .env.example          example environment variables (copy to .env)
  index.html            HTML shell; React mounts into #root
  vite.config.js        Vite plugins: React and Tailwind
  src/
    main.jsx            entry point; wraps the app in the router
    App.jsx             route table
    index.css           Tailwind import
    config/
      env.js            reads VITE_ environment variables in one place
    components/
      feedback/
        LoadingState.jsx  placeholder cards while a list loads
        EmptyState.jsx    shown when a request worked but there is nothing to list
        ErrorState.jsx    shown when a request fails, with a Try again button
      layout/
        AppLayout.jsx   shared shell: header, navigation, main content
        Header.jsx
        NavBar.jsx      top-level navigation links
      scholarships/
        ScholarshipCard.jsx      one scholarship; reusable on any page
        formatScholarship.js     display text for amount, deadline and link
    pages/              one component per route
    services/
      apiClient.js      fetch wrapper for the backend API
      scholarshipService.js  GET /scholarships, mapped to what the UI shows
    hooks/
      useApi.js         loads data from the API with loading and error state
      useScholarships.js  loads scholarships, with loading, error and retry
```

What goes where:

* **pages/**: one file per route, named `SomethingPage.jsx`. A page arranges components and loads its data.
* **components/**: reusable UI pieces. Group them in folders by feature (for example `components/scholarships/`). Layout pieces live in `components/layout/`.
* **services/**: code that talks to the backend. Add one file per area, such as `scholarshipService.js`, and build each one on `apiRequest` from `apiClient.js`.
* **hooks/**: reusable React hooks, named `useSomething.js`.
* **config/**: environment variables and app-wide settings.

## Adding a page

1. Create `src/pages/MyPage.jsx`.
2. Add a route for it in `src/App.jsx`, inside the `AppLayout` route so it gets the header and navigation.
3. If it needs a link in the navigation bar, add it to `NAV_ITEMS` in `src/components/layout/NavBar.jsx`.

## Showing scholarships from the API

The Discover page (`pages/ScholarshipsPage.jsx`) gets its data through three layers:

1. `services/scholarshipService.js` calls `GET /scholarships` with `apiRequest` and turns each record into the shape the UI uses.
2. `hooks/useScholarships.js` runs that call and tracks `status` (`loading`, `success` or `error`), the scholarships, and a `reload` function.
3. The page shows `LoadingState`, `ErrorState`, `EmptyState` or a grid of `ScholarshipCard` components.

No scholarship records are stored in the frontend. A field the API does not provide stays empty, and the card shows "Not listed" instead of a made-up amount or deadline.

The API field names the frontend expects are listed in `FIELD_ALIASES` at the top of `scholarshipService.js`. If the backend schema changes, change them there. The backend also has to allow cross-origin requests (CORS) from the site's address: `http://localhost:8080` for Docker, `http://localhost:5173` for `npm run dev`.

To show scholarships on another page, call `useScholarships()` and render each one with `ScholarshipCard`.

## Environment variables

| Variable | Default | What it is |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of the FastAPI backend, as seen from the browser |

Read variables through `src/config/env.js` instead of using `import.meta.env` in other files. Only variables that start with `VITE_` reach the browser, and anything in them is public, so never put secrets or API keys in a `VITE_` variable.

For local development, set them in `frontend/.env` and restart `npm run dev`. In Docker, they are passed as build arguments; see [setup.md](setup.md#frontend-environment-variables).

## Styling

Tailwind v4 is set up through the `@tailwindcss/vite` plugin and the `@import "tailwindcss";` line in `src/index.css`. There is no `tailwind.config.js`, because v4 does not need one. Style components with Tailwind classes in JSX.
