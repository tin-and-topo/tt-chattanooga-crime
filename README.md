# Chattanooga Crime Statistics

**tin+topo**

[![Python](https://img.shields.io/badge/Python-3.x-blue.svg)](https://www.python.org/)
[![Geopandas](https://img.shields.io/badge/Geopandas-Active-success.svg)](https://geopandas.org/)
[![AGOL](https://img.shields.io/badge/ArcGIS_Online-Ready-orange.svg)](https://www.arcgis.com/)

> **Briefly describe the purpose of this project here.** What spatial problem does this solve? Who is the end user? What data does it produce?

---

## Repository Structure

This project follows the standard `tin+topo` template structure to keep data, exploration, and production code completely separated:

```text
├── data/
│   ├── processed/         # Cleaned, derived, or finalized spatial data
│   └── raw/               # Original, unaltered spatial downloads (DO NOT COMMIT to Git)
├── notebooks/             # Jupyter Notebooks for spatial exploration and prototyping
├── scripts/               # Production-ready Python or Node.js scripts
├── src/                   # React application source code
├── supabase/functions/    # Server-side Supabase Edge Functions
├── .env.example           # Template for local environment variables and secrets
├── .gitignore             # Standard GIS ignore rules (blocks massive spatial binaries)
├── AGENTS.md and CLAUDE.md   # AI coding-agent constraints and project guidance
├── README.md              # Project documentation (You are here!)
└── requirements.txt       # Python dependencies (pandas, geopandas, arcgis, etc.)
```

## Getting Started

### 1. Clone the Repository
Clone this repository to your local machine (e.g., `C:\github\[project-name]`). Do not clone into a OneDrive-synced folder like `Documents` to avoid sync conflicts.

### 2. Configure Environment Variables
**Never commit actual credentials to GitHub.**
1. Create a copy of `.env.example` and rename it to `.env`.
2. Fill in only the public Vite configuration values required by the client. Configure server-side secrets such as `FBI_CRIME_API_KEY` with Supabase secrets; do not put them in `.env` or source code.

### 3. Install Dependencies
Install the required libraries to run this project:

Python 3.11. `.venv` is the WSL environment. `venv` is the Windows environment. Create the one for the OS you are using, then install the development requirements (they include the production requirements):

```sh
# WSL / Linux
uv venv --python 3.11 --seed .venv
. .venv/bin/activate
python -m pip install -r requirements-dev.txt
```

```bat
REM Windows
uv venv --python 3.11 --seed venv
venv\Scripts\activate
python -m pip install -r requirements-dev.txt
```

For the web application, install the locked Node.js dependencies, then add the other operating system's native packages:

```sh
npm ci
node scripts/link-node-platforms.mjs
npm run lint
npm run typecheck
npm test
npm run build
```

The shared setup used by Codespaces, Cursor cloud agents, the dev container, and CI is:

```sh
bash scripts/setup.sh
```

Node is pinned to 26.15.1 in `.nvmrc` and `.node-version`. Preview the app with `npm run dev -- --host 0.0.0.0 --port 5173`.

---

## Development environments

The same setup script, `scripts/setup.sh`, prepares Codespaces, Cursor cloud agents, CI, and a local dev container.

### Phone: GitHub Codespaces

1. In the phone browser, open this repository on GitHub.
2. Choose **Code**, then **Codespaces**, then create a codespace on the branch you want.
3. Wait for the container to finish `scripts/setup.sh`.
4. Start the app with `npm run dev -- --host 0.0.0.0 --port 5173` if it is not already running.
5. Open the **Ports** tab and open port 5173 in the browser. The forwarded address looks like `https://<codespace>-5173.app.github.dev`.

Codespaces uses `.devcontainer/devcontainer.json`. Keep the codespace stopped when you are not using it.

### Cursor cloud agents

`.cursor/environment.json` runs `scripts/setup.sh` and starts the Vite dev server on port 5173. Agents can recheck with `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

### Windows PC: WSL2 and Reopen in Container

1. Install Docker Desktop with the WSL2 backend, plus VS Code or Cursor with the Dev Containers extension.
2. Clone this repository inside the WSL2 filesystem, not under `/mnt/c`.
3. Open that folder and run **Dev Containers: Reopen in Container**.
4. After the container starts, run `npm run dev -- --host 0.0.0.0 --port 5173` and open the forwarded port 5173 preview.

The Windows host does not need a separate Node install for this path.

### Secrets

Do not commit secrets or `.env`.

- Local Vite values live only in a gitignored `.env` copied from `.env.example`: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- `FBI_CRIME_API_KEY` lives only in Supabase secrets. Do not put it in `.env` or any `VITE_*` variable.
- GitHub Codespaces, Cursor cloud agents, and CI do not need these values to lint, typecheck, test, or build.

---

## Data Handling Rules

1. **Large Spatial Files:** Do not commit `.shp`, `.gdb`, `.tif`, or any large spatial binaries to this repository.
2. **Raw Data:** Store all raw downloads in `data/raw/`. Treat this folder as read-only.
3. **Outputs:** Write all cleaned, intermediate, and final spatial outputs to `data/processed/`.

---

## AI Agent Compatibility

This repository is pre-configured to work with `tin+topo` AI coding assistants and enterprise models.
Please refer to [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) for specific instructions on how agents should interact with this codebase.

---

## Point of Contact

* **Project Owner:** Colin T. Stiles | cts@tinandtopo.com
* **Last Updated:** 2026-12-30
