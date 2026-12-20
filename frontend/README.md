# AutoPredict PK | Pakistan Car Price Predictor

AutoPredict PK estimates used-car prices in Pakistan using historical listings and vehicle specifications. The React client can run independently with demonstration data or connect to the project's FastAPI service.

**Estimate based on historical listing data, not a market valuation.**

## Features

- Nine vehicle fields with linked make, model and version lists, validation and accessible error messages.
- A responsive gauge, price range and summary of the submitted vehicle. Prices appear in PKR and in lakh or crore where appropriate.
- Model comparison by MAE and R², dataset information and permutation feature importance.
- Keyboard navigation, reduced-motion support, loading indicators and retry controls.

The estimate range uses the model's mean absolute error. It is not a statistical confidence interval. R² measures explained variation. The models were selected and evaluated using the same test set.

## Stack and structure

React with JavaScript, Vite, Tailwind CSS, Lucide React, Framer Motion and the browser Fetch API. The charts use CSS and SVG.

```text
frontend/
├── public/           Automotive illustration and favicon
├── screenshots/      Browser captures
├── src/
│   ├── components/   Form, dashboard, charts and navigation
│   ├── data/         Mock API fixtures
│   ├── lib/          Requests, validation and formatting
│   ├── sections/     Landing page and predictor sections
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example      Mock configuration template
├── api.test.js       Node API and formatter tests
├── live-check.js     Live endpoint and CORS checks
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Install and preview

Use Node.js 22.12+ with npm (tested with Node 24). Python 3.12 is recommended for live predictions. Run the following in PowerShell from the repository root.

```powershell
Set-Location frontend
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd run dev
```

Open [AutoPredict PK](http://localhost:5173). Vite requires port 5173 because the backend allows the frontend on that port. Stop the dev server with Ctrl+C.

### Configuration

The template starts in mock mode.

```ini
VITE_API_URL=http://127.0.0.1:8000
VITE_USE_MOCK=true
```

- `VITE_API_URL` sets the API base URL. Vite exposes these settings to the browser, so keep secrets out of them.
- `VITE_USE_MOCK=true` uses local fixtures, a fixed sample price and demonstration metrics. No backend is needed.
- `VITE_USE_MOCK=false` sends requests to FastAPI. Failed requests show errors without substituting samples.

Change `frontend/.env` and restart Vite to switch modes. Keep the example file in mock mode.

## Start FastAPI

Use a separate PowerShell terminal from the repository root. For a fresh checkout with the Python 3.12 launcher, create the isolated environment once.

```powershell
py -3.12 -m venv frontend\.venv
.\frontend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

For an existing environment, skip creation and installation. Run these commands from the repository root each time the backend needs starting.

```powershell
Set-Location backend
$env:PYTHONDONTWRITEBYTECODE = "1"
..\frontend\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

The service loads `model.joblib`, `options.json` and `metrics.json` from `backend/artifacts/`. No retraining or PowerShell activation is necessary. Check [health](http://127.0.0.1:8000/health) and [interactive API documentation](http://127.0.0.1:8000/docs), then set the frontend to real mode.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/health` | Check service status |
| GET | `/options` | Load nested vehicle choices, registration cities, assemblies, transmissions and manufacturing years |
| POST | `/predict` | Submit vehicle details and receive `predicted_price`, `low`, `high` and `currency` |
| GET | `/metrics` | Retrieve the selected model, error metrics, row count, comparisons and feature scores |

Send JSON with the exact strings from the options endpoint for `make`, `model`, `version`, `assembly`, `city` and `transmission`. Use integers for `year` (1990–2021), `mileage` (1–500,000 km) and `cc` (550–7,000). See the [API contract](../docs/api-contract.md) and [project setup](../README.md).

## Test and build

From `frontend/` run the following.

```powershell
node --test api.test.js
npm.cmd run build
```

The tests cover mock responses, request construction, simulated failures, timeouts and formatting. They do not require FastAPI. Vite writes the production bundle to `dist/`. Select the intended API mode before building. For a local preview after stopping the dev server, run `npm.cmd run preview -- --port 5173 --strictPort`.

For a live check, submit a vehicle from the returned options, compare the dashboard with the Network panel's prediction response, reset the form and repeat with another model. Confirm that the metrics section matches `/metrics` and that demonstration labels are absent.

Run `node live-check.js` from `frontend/` with FastAPI running. This check contacts the configured API directly, even in mock mode. It verifies the four endpoints, CORS for localhost, two valid predictions and expected HTTP 400 and 422 responses.

## Screenshots

These captures show the local app connected to FastAPI.

- [Desktop homepage](screenshots/homepage.png)
- [Completed vehicle form](screenshots/vehicle-form.png)
- [Live prediction and submitted vehicle](screenshots/prediction.png)
- [Model performance](screenshots/model-performance.png)
- [Mobile homepage](screenshots/mobile.png)

## Contributors

- Muhammad Hamza — Frontend Development
- Luqman — Machine Learning and Backend Development
