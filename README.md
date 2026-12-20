
# Pakistan Car Price Predictor

A machine learning web application that estimates used
car prices in Pakistan based on vehicle specifications.

## Project Features

- Used car price prediction in PKR
- Estimated lower and upper price ranges
- Dynamic car make, model and version dropdowns
- Machine learning model comparison
- Feature importance analysis
- REST API with input validation
- Interactive API documentation

## Technology Stack

### Frontend

- React
- Vite

### Backend

- Python 3.12
- FastAPI
- Uvicorn
- Pydantic

### Machine Learning

- Pandas
- NumPy
- Scikit-learn
- XGBoost
- Joblib
- Google Colab

## Dataset

Source: CARTE Benchmark — Used Cars Pakistan

Dataset URL:

https://huggingface.co/datasets/inria-soda/carte-benchmark/raw/89bf4c3a08f93ee7bf22c9c6c23e78ffbd2d3e8d/data_raw/used_cars_pakistan.csv

| Description | Value |
|---|---:|
| Original records | 72,655 |
| Cleaned records | 70,390 |
| Removed records | 2,265 |
| Car makes | 30 |
| Car models | 165 |
| Car versions | 1,197 |
| Registration categories | 182 |
| Manufacturing years | 1990–2021 |
| Training records | 56,312 |
| Testing records | 14,078 |

The original collection date has not been verified.

## Data Preprocessing

- Removed duplicate records.
- Checked missing values.
- Cleaned categorical values.
- Filtered invalid numerical values.
- Removed rare make and model combinations.
- Applied one-hot encoding to categorical features.
- Applied standard scaling to numerical features.
- Created a car age feature using 2026 as the reference year.
- Applied logarithmic transformation to target prices.
- Used an 80/20 training and testing split.

## Model Performance

Three regression models were trained and evaluated.

| Model | MAE (PKR) | RMSE (PKR) | R2 |
|---|---:|---:|---:|
| Ridge Regression | 287,752 | 1,084,257 | 0.924603 |
| Random Forest | 230,663 | 741,656 | 0.964723 |
| XGBoost | 233,783 | 736,374 | 0.965224 |

Random Forest was selected because it achieved the
lowest mean absolute error and met the model size limit.

### Selected Model

- Algorithm: Random Forest Regressor
- Number of trees: 100
- Maximum depth: 18
- R-squared score: 0.964723
- Mean absolute error: PKR 230,663
- Model file size: Approximately 24.46 MB

## Feature Importance

Features ranked using permutation importance:

1. Engine capacity
2. Car age
3. Transmission
4. Model
5. Make
6. Mileage
7. Version
8. Registered city
9. Assembly

## Machine Learning and Backend Structure

    pakistan-car-price-predictor/
    ├── backend/
    │   ├── artifacts/
    │   │   ├── model.joblib
    │   │   ├── options.json
    │   │   └── metrics.json
    │   ├── main.py
    │   └── requirements.txt
    ├── ml/
    │   └── train.py
    ├── docs/
    │   └── api-contract.md
    ├── .gitignore
    └── README.md

## Installation and Setup

### 1. Clone the Repository

    git clone https://github.com/luqmanrozii/pakistan-car-price-predictor.git
    cd pakistan-car-price-predictor

### 2. Create a Virtual Environment

Python 3.12 is recommended.

    py -3.12 -m venv .venv

### 3. Activate the Environment

Windows PowerShell:

    .\.venv\Scripts\Activate.ps1

### 4. Install Dependencies

    python -m pip install -r backend/requirements.txt

### 5. Start the Backend

    cd backend
    python -m uvicorn main:app --reload --port 8000

Backend URL:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Check backend status |
| GET | /options | Get supported car options |
| GET | /metrics | Get model performance |
| POST | /predict | Predict car price |

Full API documentation:

[API Contract](docs/api-contract.md)

## Example Prediction

Input:

- Make: Toyota
- Model: Corolla
- Version: GLi 1.3 VVTi
- Year: 2018
- Mileage: 65,000 km
- Engine capacity: 1300cc
- Assembly: Local
- Registered city: Lahore
- Transmission: Manual

Verified API response:

    {
        "predicted_price": 2901674,
        "low": 2671010,
        "high": 3132337,
        "currency": "PKR"
    }

## Retraining the Model

From the project root, with dependencies installed:

    python ml/train.py

The training script loads the local dataset if available.
Otherwise, it loads the dataset from Hugging Face.

It performs preprocessing, model training, evaluation,
model selection and artifact generation.

The existing trained model allows the backend to run
without retraining.

## Project Limitations

- Predictions are based on historical used car data.
- Current market prices have not been independently verified.
- Manufacturing years are limited to 1990–2021.
- The dataset contains inconsistent category capitalization.
- Vehicle condition and accident history are not included.
- Estimated price ranges are based on average model error,
  not statistical confidence intervals.
- The R-squared score does not represent percentage accuracy.
- Model selection and evaluation used the same test set.
- Not all combinations of vehicle specifications are validated.

## Future Improvements

- Collect recent used car listings.
- Support newer car models.
- Improve category normalization.
- Add vehicle condition and accident history.
- Improve vehicle specification validation.
- Evaluate using a separate final test dataset.
- Deploy the application online.

## Contributors

| Contributor | Responsibility |
|---|---|
| Luqman | Machine learning and backend development |
| Hamza Khan | Frontend development |

## Project Purpose

This project demonstrates the practical integration
of machine learning, REST APIs and web development
for used car price estimation in Pakistan.
