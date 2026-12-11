# How to set up the site with Docker

This is the setup that is in the repo today. One Docker Compose project, `essdev-scholarship-tracker`, builds the React app and serves it. You do not need Node.js installed on your machine. The image builds the site, then nginx serves the result.

When it is working, [http://localhost:8080](http://localhost:8080) shows the Scholarship Finder layout: a header, a navigation bar (Dashboard, Discover, Matches, Tracker, Profile) and a **Dashboard** heading.

## What to install

1. **Git**, so you can clone the repo.
2. **Docker Desktop**, current version, with the Docker Compose plugin (it is included).
3. On Windows, turn on **WSL2** and use it as the Docker Desktop backend. In Docker Desktop: Settings, General, "Use the WSL 2 based engine".

Start Docker Desktop and wait until it says the engine is running before you use any `docker` command. If the engine is stopped, commands fail with `failed to connect to the docker API` and a missing `dockerDesktopLinuxEngine` pipe.

A browser is the only other thing you need. No `.env` file is required for this setup. The backend API URL defaults to `http://localhost:8000`; see [Frontend environment variables](#frontend-environment-variables) to change it.

## Get the code

```powershell
git clone https://github.com/NathanielCheung/ESSDEV_Scholarship_Finder.git
cd ESSDEV_Scholarship_Finder
```

Run every command below from that folder, the one that contains `docker-compose.yml`.

## Start the site

```powershell
docker compose up --build
```

The first run downloads the Node and nginx images, installs the frontend packages from `frontend/package-lock.json`, builds the Vite app, and starts the container. Leave this window open. The site stays up until you stop the command with Ctrl+C.

To run it in the background instead:

```powershell
docker compose up --build -d
```

## Check that it is actually running

1. Open [http://localhost:8080](http://localhost:8080). The page title is `essdev`, and you land on the Scholarship Finder **Dashboard** page, with the header and the navigation bar. Clicking a link in the navigation bar switches the page and underlines the active link. The Discover page loads scholarships from the backend API. This Docker setup does not include the API yet, so Discover shows "Scholarships could not be loaded" until the API is running at the address in `VITE_API_BASE_URL`. That message is expected here.
2. In another terminal, from the repo folder:

```powershell
docker compose ps
```

You want one service, `web`, with a status of `Up` and the port mapping `0.0.0.0:8080->80/tcp`. The container name is `essdev-scholarship-tracker-web-1`. The Compose project name is `essdev-scholarship-tracker`.

A quick HTTP check from PowerShell:

```powershell
(Invoke-WebRequest -Uri http://localhost:8080 -UseBasicParsing).StatusCode
```

`200` means nginx answered. If the browser still looks empty, hard-refresh the page. The layout is drawn by the React app after the page loads, so a cached blank response can linger for a moment.

Follow the container log if the page does not come up:

```powershell
docker compose logs web
```

A healthy start ends with nginx listening. A healthy build, earlier in that log or in the `up --build` output, includes `vite build` finishing and `built in`.

## Stop it

If `docker compose up` is running in the foreground, press Ctrl+C, then:

```powershell
docker compose down
```

`down` stops the container and removes the project network. Images stay on disk, so the next start is faster. Use `docker compose up --build` again after you change the frontend, so the image is rebuilt.

## What the containers are doing

`docker-compose.yml` defines one service, `web`.

* The build context is `frontend/`.
* `frontend/Dockerfile` uses Node 24 to run `npm ci` and `npm run build`.
* Compose passes the backend API URL to that build as the `VITE_API_BASE_URL` build argument.
* The built files in `dist` are copied into an nginx 1.27 image, which listens on port 80 inside the container.
* Compose publishes that port on your machine as **8080**.

Only this web container exists right now. The database, API, and other services described in the README are not part of this setup yet.

## Frontend environment variables

The frontend reads one variable, `VITE_API_BASE_URL`: the address the browser uses to reach the backend API. It defaults to `http://localhost:8000`.

Vite writes `VITE_` variables into the JavaScript bundle when the app is built, not when the container starts. So to change the URL for Docker, set it and rebuild:

```powershell
$env:VITE_API_BASE_URL = "http://localhost:9000"
docker compose up --build
```

Or put `VITE_API_BASE_URL=http://localhost:9000` in a `.env` file in the repo root, next to `docker-compose.yml`. Never commit `.env`.

For working on the frontend without Docker (with hot reload), see [frontend.md](frontend.md).

## If it does not work

**Docker says it cannot connect to the docker API.** Docker Desktop is not running, or it is still starting. Open Docker Desktop, wait until the engine is running, and run `docker compose up --build` again.

**`docker compose` is not recognized.** Docker Desktop is not installed, or its CLI is not on your PATH. Install Docker Desktop, then open a new terminal.

**The build fails on `npm ci`.** `frontend/package-lock.json` has to be present next to `frontend/package.json`. Do not delete the lockfile. From a clean clone, Compose copies both files into the image.

**Port 8080 is already in use.** Another program, or an older copy of this project, is bound to that port. See what is using it:

```powershell
docker ps
netstat -ano | findstr :8080
```

Stop the other container with `docker compose down` from the folder that started it, or stop the listed process. Then start this project again. If you need a different host port, change the left side only in `docker-compose.yml`:

```yaml
ports:
  - "8081:80"
```

The site would then be at [http://localhost:8081](http://localhost:8081). Leave `80` as the container port.

**The container is Up, but the browser cannot connect.** Confirm you are using `http://localhost:8080`, not port 80, and that `docker compose ps` shows `8080->80`. Then read `docker compose logs web`.

**The page loads and stays blank, with no header or navigation.** Reload without cache. If it is still blank, rebuild so the latest frontend is what nginx is serving:

```powershell
docker compose down
docker compose up --build
```

**An old project named `essdev` is still running.** This repo used that name earlier. Stop it so it does not keep port 8080:

```powershell
docker compose -p essdev down
docker compose up --build
```

