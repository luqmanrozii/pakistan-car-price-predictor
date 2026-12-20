
# Pakistan Car Price Predictor — API Contract

## Base URL

http://127.0.0.1:8000

## Interactive API Documentation

http://127.0.0.1:8000/docs

## 1. Health Check

GET /health

Response:

```json
{
  "status": "ok"
}
```

## 2. Dropdown Options

GET /options

Response structure (abbreviated example):

```json
{
  "makes": {
    "Toyota": {
      "Corolla": [
        "GLi 1.3 VVTi",
        "Altis 1.6"
      ]
    }
  },
  "cities": ["Lahore", "Karachi"],
  "transmissions": ["Automatic", "Manual"],
  "assemblies": ["Imported", "Local"],
  "year_range": [1990, 2021]
}
```

The actual endpoint returns all supported categories.

Frontend requirements:

- Fetch options when the application loads.
- Populate makes from the makes object keys.
- Populate models according to the selected make.
- Populate versions according to the selected model.
- Reset dependent dropdowns when selections change.
- Use exact category names returned by the API.
- Preserve capitalization.
- Use year_range for manufacturing year limits.

## 3. Price Prediction

POST /predict

Content-Type: application/json

Request:

```json
{
  "make": "Toyota",
  "model": "Corolla",
  "version": "GLi 1.3 VVTi",
  "year": 2018,
  "mileage": 65000,
  "cc": 1300,
  "assembly": "Local",
  "city": "Lahore",
  "transmission": "Manual"
}
```

Verified response:

```json
{
  "predicted_price": 2901674,
  "low": 2671010,
  "high": 3132337,
  "currency": "PKR"
}
```

### Input Validation

| Field | Type | Requirement |
|---|---|---|
| make | string | Supported make |
| model | string | Supported model |
| version | string | Supported version |
| year | integer | 1990 to 2021 |
| mileage | integer | 1 to 500000 km |
| cc | integer | 550 to 7000 |
| assembly | string | Local or Imported |
| city | string | Supported registration city |
| transmission | string | Manual or Automatic |

All fields are required.

### Error Responses

- 400: Unsupported category or combination of make, model and version.
- 422: Missing fields or invalid input values.
- 500: Internal prediction failure.

Example:

```json
{
  "detail": "Model is not available for the selected make."
}
```

## 4. Model Metrics

GET /metrics

Returns:

- best_model: Selected model name.
- mae: Mean absolute error in PKR.
- rmse: Root mean squared error in PKR.
- r2: R-squared score.
- rows_used: Cleaned dataset size.
- models: Performance results for all three models.
- feature_importance: Importance scores for input features.

### Selected Model Performance

| Metric | Value |
|---|---|
| Model | RandomForest |
| MAE | PKR 230663.43 |
| RMSE | PKR 741655.72 |
| R2 | 0.964723 |
| Dataset rows | 70390 |

## 5. React Integration

Example prediction request:

```javascript
const response = await fetch(
  "http://127.0.0.1:8000/predict",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(carDetails)
  }
);

const data = await response.json();

if (!response.ok) {
  throw new Error(
    typeof data.detail === "string"
      ? data.detail
      : "Invalid input or prediction failed."
  );
}

console.log(data);
```

## 6. Allowed Frontend Origins

- http://localhost:5173
- http://127.0.0.1:5173

## 7. Start Backend

From the repository root, activate the Python virtual
environment and run:

```powershell
python -m pip install -r backend/requirements.txt
cd backend
python -m uvicorn main:app --reload --port 8000
```

## 8. Known Limitations

- Predictions are based on historical used car data.
- Manufacturing years are limited to 1990–2021.
- Predictions are not verified current market valuations.
- Price ranges use the model's mean absolute error.
- Price ranges are not statistical confidence intervals.
- Some dataset categories differ only in capitalization.
- The API does not validate every possible combination
  of engine capacity, version, year and transmission.
- Model selection used the same test set as evaluation.
- R-squared is not a percentage prediction accuracy.
