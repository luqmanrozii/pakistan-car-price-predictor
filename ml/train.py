
import json
import time
import joblib
import numpy as np
import pandas as pd

from pathlib import Path
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.linear_model import Ridge
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)
from xgboost import XGBRegressor


# Project configuration

ROOT = Path(__file__).resolve().parents[1]

DATA_PATH = ROOT / "ml" / "data" / "used_cars_pakistan.csv"

ARTIFACT_DIR = ROOT / "backend" / "artifacts"

DATA_URL = (
    "https://huggingface.co/datasets/inria-soda/"
    "carte-benchmark/raw/"
    "89bf4c3a08f93ee7bf22c9c6c23e78ffbd2d3e8d/"
    "data_raw/used_cars_pakistan.csv"
)

REFERENCE_YEAR = 2026
RANDOM_STATE = 42

CATEGORICAL_FEATURES = [
    "Make",
    "Model",
    "Version",
    "Assembly",
    "Registered City",
    "Transmission"
]

NUMERICAL_FEATURES = [
    "car_age",
    "CC",
    "Mileage"
]

FEATURES = CATEGORICAL_FEATURES + NUMERICAL_FEATURES


# Load dataset

def load_data():

    if DATA_PATH.exists():
        print("Loading local dataset...")
        df = pd.read_csv(DATA_PATH)

    else:
        print("Loading dataset from Hugging Face...")
        df = pd.read_csv(DATA_URL)

    print("Original rows:", len(df))

    return df


# Clean dataset

def clean_data(df):

    df = df.copy()
    df.columns = df.columns.str.strip()

    for col in CATEGORICAL_FEATURES:

        df[col] = df[col].astype("string").str.strip()
        df[col] = df[col].replace("", pd.NA)

    for col in ["Price", "Make_Year", "CC", "Mileage"]:

        df[col] = pd.to_numeric(
            df[col],
            errors="coerce"
        )

    df = df.dropna()
    df = df.drop_duplicates()

    df = df[df["Price"].between(100000, 100000000)]
    df = df[df["Make_Year"].between(1990, 2021)]
    df = df[df["CC"].between(550, 7000)]
    df = df[df["Mileage"].between(1, 500000)]

    df = df[
        df["Assembly"].isin(["Local", "Imported"])
        & df["Transmission"].isin(["Manual", "Automatic"])
    ]

    counts = df.groupby(
        ["Make", "Model"]
    )["Price"].transform("size")

    df = df[counts >= 10].copy()
    df = df.reset_index(drop=True)

    print("Cleaned rows:", len(df))

    return df


# Create preprocessing pipeline

def create_preprocessor():

    return ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(
                    handle_unknown="ignore",
                    sparse_output=True
                ),
                CATEGORICAL_FEATURES
            ),
            (
                "numerical",
                StandardScaler(),
                NUMERICAL_FEATURES
            )
        ],
        sparse_threshold=1.0
    )


# Define machine learning models

def create_models():

    return {
        "Ridge": Ridge(
            alpha=1.0,
            solver="lsqr"
        ),

        "RandomForest": RandomForestRegressor(
            n_estimators=100,
            max_depth=18,
            min_samples_leaf=3,
            max_features=0.7,
            random_state=RANDOM_STATE,
            n_jobs=2
        ),

        "XGBoost": XGBRegressor(
            n_estimators=500,
            learning_rate=0.05,
            max_depth=7,
            subsample=0.8,
            colsample_bytree=0.8,
            objective="reg:squarederror",
            tree_method="hist",
            random_state=RANDOM_STATE,
            n_jobs=2,
            verbosity=0
        )
    }


# Convert model predictions back to PKR

def predict_price(model, X):

    return np.maximum(
        np.expm1(model.predict(X)),
        0
    )


# Custom scoring function

def pkr_mae_scorer(model, X, y):

    predictions = predict_price(model, X)

    return -mean_absolute_error(y, predictions)


# Train and compare models

def train_models(X_train, X_test, y_train, y_test):

    trained_models = {}
    results = []

    y_train_log = np.log1p(y_train)

    for name, model in create_models().items():

        print(f"\nTraining {name}...")

        start = time.time()

        pipeline = Pipeline([
            ("preprocessor", create_preprocessor()),
            ("model", model)
        ])

        pipeline.fit(X_train, y_train_log)

        predictions = predict_price(pipeline, X_test)

        mae = mean_absolute_error(y_test, predictions)

        rmse = np.sqrt(
            mean_squared_error(y_test, predictions)
        )

        r2 = r2_score(y_test, predictions)

        trained_models[name] = pipeline

        results.append({
            "name": name,
            "mae": float(mae),
            "rmse": float(rmse),
            "r2": float(r2)
        })

        print(f"MAE: PKR {mae:,.2f}")
        print(f"RMSE: PKR {rmse:,.2f}")
        print(f"R2: {r2:.4f}")
        print(f"Time: {time.time() - start:.2f} seconds")

    return trained_models, results


# Calculate feature importance

def calculate_importance(model, X_test, y_test):

    X_sample = X_test.sample(
        n=min(2000, len(X_test)),
        random_state=RANDOM_STATE
    )

    y_sample = y_test.loc[X_sample.index]

    importance = permutation_importance(
        model,
        X_sample,
        y_sample,
        scoring=pkr_mae_scorer,
        n_repeats=3,
        random_state=RANDOM_STATE,
        n_jobs=1
    )

    records = [
        {
            "feature": str(feature),
            "importance": float(value)
        }
        for feature, value in zip(
            X_sample.columns,
            importance.importances_mean
        )
    ]

    return sorted(
        records,
        key=lambda item: item["importance"],
        reverse=True
    )


# Error analysis

def analyze_errors(model, X_test, y_test):

    report = X_test.copy()

    report["Actual_Price"] = y_test

    report["Predicted_Price"] = predict_price(
        model, X_test
    )

    report["Absolute_Error"] = abs(
        report["Actual_Price"] -
        report["Predicted_Price"]
    )

    report["Percentage_Error"] = (
        report["Absolute_Error"] /
        report["Actual_Price"] * 100
    )

    print("\n10 WORST PREDICTIONS")

    print(
        report.nlargest(10, "Absolute_Error")[
            [
                "Make",
                "Model",
                "Version",
                "Actual_Price",
                "Predicted_Price",
                "Absolute_Error"
            ]
        ].round(0).to_string(index=False)
    )

    report["Price_Range"] = pd.cut(
        report["Actual_Price"],
        bins=[
            0,
            1000000,
            3000000,
            5000000,
            10000000,
            np.inf
        ],
        labels=[
            "Below 1M",
            "1M - 3M",
            "3M - 5M",
            "5M - 10M",
            "Above 10M"
        ],
        include_lowest=True
    )

    summary = report.groupby(
        "Price_Range",
        observed=True
    ).agg(
        Cars=("Actual_Price", "count"),
        MAE=("Absolute_Error", "mean"),
        MAPE=("Percentage_Error", "mean")
    )

    print("\nERROR BY PRICE RANGE")
    print(summary.round(2).to_string())


# Generate frontend dropdown options

def create_options(df):

    makes = {}

    for make, make_group in df.groupby("Make"):

        makes[str(make)] = {}

        for model, model_group in make_group.groupby("Model"):

            makes[str(make)][str(model)] = sorted(
                model_group["Version"].unique().tolist()
            )

    return {
        "makes": makes,

        "cities": sorted(
            df["Registered City"].unique().tolist()
        ),

        "transmissions": sorted(
            df["Transmission"].unique().tolist()
        ),

        "assemblies": sorted(
            df["Assembly"].unique().tolist()
        ),

        "year_range": [
            int(df["Make_Year"].min()),
            int(df["Make_Year"].max())
        ]
    }


# Save JSON files

def save_json(data, filename):

    with open(
        ARTIFACT_DIR / filename,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            data,
            file,
            indent=2,
            ensure_ascii=False,
            allow_nan=False
        )


# Main training workflow

def main():

    ARTIFACT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    df = clean_data(load_data())

    df["car_age"] = REFERENCE_YEAR - df["Make_Year"]

    X = df[FEATURES].copy()
    y = df["Price"].copy()

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=RANDOM_STATE
    )

    print("Training rows:", len(X_train))
    print("Testing rows:", len(X_test))

    trained_models, results = train_models(
        X_train,
        X_test,
        y_train,
        y_test
    )

    results_df = pd.DataFrame(results).sort_values("mae")

    print("\nMODEL COMPARISON")
    print(results_df.to_string(index=False))

    # Select lowest MAE model under 90 MB

    best_model = None
    best_result = None

    candidate_path = ARTIFACT_DIR / "candidate.joblib"

    for result in sorted(
        results,
        key=lambda item: item["mae"]
    ):

        candidate = trained_models[result["name"]]

        joblib.dump(
            candidate,
            candidate_path,
            compress=3
        )

        size_mb = candidate_path.stat().st_size / 1_000_000

        if size_mb < 90:

            best_model = candidate
            best_result = result
            break

        candidate_path.unlink()

    if best_model is None:
        raise RuntimeError("No model meets the size limit.")

    print("\nSelected model:", best_result["name"])
    print(f"Model size: {size_mb:.2f} MB")

    importance = calculate_importance(
        best_model,
        X_test,
        y_test
    )

    print("\nFEATURE IMPORTANCE")
    print(pd.DataFrame(importance).to_string(index=False))

    analyze_errors(best_model, X_test, y_test)

    metrics = {
        "best_model": best_result["name"],
        "mae": best_result["mae"],
        "rmse": best_result["rmse"],
        "r2": best_result["r2"],
        "rows_used": int(len(df)),
        "models": results,
        "feature_importance": importance
    }

    # Verify serialized model before replacing existing file

    loaded_model = joblib.load(candidate_path)

    sample = X_test.iloc[[0]]

    assert np.allclose(
        best_model.predict(sample),
        loaded_model.predict(sample)
    )

    candidate_path.replace(
        ARTIFACT_DIR / "model.joblib"
    )

    save_json(create_options(df), "options.json")
    save_json(metrics, "metrics.json")

    print("\nTraining completed successfully.")
    print("Artifacts saved to:", ARTIFACT_DIR)


if __name__ == "__main__":
    main()
