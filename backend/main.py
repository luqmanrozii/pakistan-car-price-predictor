
import json
import joblib
import logging
import numpy as np
import pandas as pd

from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict


# Configuration

ARTIFACT_DIR = Path(__file__).resolve().parent / "artifacts"

REFERENCE_YEAR = 2026

logger = logging.getLogger(__name__)

artifacts = {}


# Load model and JSON files once at startup

@asynccontextmanager
async def lifespan(app: FastAPI):

    artifacts["model"] = joblib.load(
        ARTIFACT_DIR / "model.joblib"
    )

    with open(
        ARTIFACT_DIR / "options.json",
        encoding="utf-8"
    ) as file:

        artifacts["options"] = json.load(file)

    with open(
        ARTIFACT_DIR / "metrics.json",
        encoding="utf-8"
    ) as file:

        artifacts["metrics"] = json.load(file)

    print("Model and artifacts loaded successfully.")

    yield

    artifacts.clear()


# Create FastAPI application

app = FastAPI(
    title="Pakistan Car Price Predictor",
    description="Machine learning API for used car price prediction in PKR.",
    version="1.0.0",
    lifespan=lifespan
)


# Allow React frontend connections

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Request validation

class CarInput(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    make: str = Field(min_length=1, max_length=100)
    model: str = Field(min_length=1, max_length=100)
    version: str = Field(min_length=1, max_length=200)

    year: int = Field(ge=1990, le=2021)

    mileage: int = Field(ge=1, le=500000)

    cc: int = Field(ge=550, le=7000)

    assembly: str = Field(min_length=1, max_length=100)
    city: str = Field(min_length=1, max_length=100)
    transmission: str = Field(min_length=1, max_length=100)


# Response format

class PredictionResponse(BaseModel):

    predicted_price: int
    low: int
    high: int
    currency: str


# Health endpoint

@app.get("/health")
def health():

    return {"status": "ok"}


# Dropdown options endpoint

@app.get("/options")
def get_options():

    return artifacts["options"]


# Model metrics endpoint

@app.get("/metrics")
def get_metrics():

    return artifacts["metrics"]


# Validate supported car categories

def validate_categories(car: CarInput):

    options = artifacts["options"]
    makes = options["makes"]

    if car.make not in makes:

        raise HTTPException(
            status_code=400,
            detail=f"Unsupported car make: {car.make}"
        )

    if car.model not in makes[car.make]:

        raise HTTPException(
            status_code=400,
            detail="Model is not available for the selected make."
        )

    if car.version not in makes[car.make][car.model]:

        raise HTTPException(
            status_code=400,
            detail="Version is not available for the selected model."
        )

    if car.city not in options["cities"]:

        raise HTTPException(
            status_code=400,
            detail=f"Unsupported city: {car.city}"
        )

    if car.assembly not in options["assemblies"]:

        raise HTTPException(
            status_code=400,
            detail=f"Unsupported assembly: {car.assembly}"
        )

    if car.transmission not in options["transmissions"]:

        raise HTTPException(
            status_code=400,
            detail=f"Unsupported transmission: {car.transmission}"
        )

    min_year, max_year = options["year_range"]

    if not min_year <= car.year <= max_year:

        raise HTTPException(
            status_code=400,
            detail=f"Year must be between {min_year} and {max_year}."
        )


# Car price prediction endpoint

@app.post("/predict", response_model=PredictionResponse)
def predict(car: CarInput):

    validate_categories(car)

    # Convert API fields into model features

    input_data = pd.DataFrame([{
        "Make": car.make,
        "Model": car.model,
        "Version": car.version,
        "Assembly": car.assembly,
        "Registered City": car.city,
        "Transmission": car.transmission,
        "car_age": REFERENCE_YEAR - car.year,
        "CC": car.cc,
        "Mileage": car.mileage
    }])

    try:

        # Model was trained on logarithmic prices

        log_prediction = artifacts["model"].predict(
            input_data
        )[0]

        # Convert prediction back to PKR

        predicted_price = float(
            np.expm1(log_prediction)
        )

        if not np.isfinite(predicted_price):

            raise ValueError("Invalid model prediction.")

        predicted_price = max(predicted_price, 0)

        mae = float(artifacts["metrics"]["mae"])

        low = max(predicted_price - mae, 0)

        high = predicted_price + mae

        return PredictionResponse(
            predicted_price=round(predicted_price),
            low=round(low),
            high=round(high),
            currency="PKR"
        )

    except Exception:

        logger.exception("Prediction failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate car price prediction."
        )
