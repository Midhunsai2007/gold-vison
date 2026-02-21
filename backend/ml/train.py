import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score, accuracy_score
from sklearn.linear_model import LogisticRegression
import numpy as np
import joblib
import os

def train_xgboost():
    print("Loading processed data...")
    data_path = os.path.join(os.path.dirname(__file__), 'processed_gold_data.csv')
    try:
        df = pd.read_csv(data_path)
    except FileNotFoundError:
        print(f"Error: {data_path} not found. Run data_gather.py first!")
        return
        
    df['Date'] = pd.to_datetime(df['Date'])
    df = df.sort_values('Date')
    
    # Target is tomorrow's close price (predicting 1 day ahead)
    df['Target'] = df['Close'].shift(-1)
    df = df.dropna()
    
    # Select our high-quality engineered features
    features = [
        'Open', 'High', 'Low', 'Close', 
        'MA_7', 'MA_14', 'MA_30', 
        'Daily_Return', 'Volatility_14', 
        'RSI', 'MACD', 'MACD_Signal', 
        'Close_lag_1', 'Close_lag_3', 'Close_lag_7'
    ]
    
    X = df[features]
    y = df['Target']
    
    # --- XGBoost Regressor for Price Prediction ---
    # Time-series split ONLY for evaluation
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.15, shuffle=False)
    
    print(f"Evaluating XGBoost Regressor on {len(X_train)} split samples...")
    model_eval = xgb.XGBRegressor(
        n_estimators=200, learning_rate=0.05, max_depth=6, subsample=0.8, colsample_bytree=0.8, random_state=42
    )
    model_eval.fit(X_train, y_train)
    preds = model_eval.predict(X_test)
    
    rmse = np.sqrt(mean_squared_error(y_test, preds))
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)
    
    print("\n--- XGBoost Model Evaluation Metrics ---")
    print(f"RMSE: ₹{rmse:.2f}")
    print(f"MAE: ₹{mae:.2f}")
    print(f"R² Score: {r2:.4f}")
    
    # Train the final model on the ENTIRE dataset so it knows about recent all-time highs
    print(f"\nTraining FINAL XGBoost Regressor on {len(X)} ALL samples...")
    final_model = xgb.XGBRegressor(
        n_estimators=200, learning_rate=0.05, max_depth=6, subsample=0.8, colsample_bytree=0.8, random_state=42
    )
    final_model.fit(X, y)
    
    model_path = os.path.join(os.path.dirname(__file__), 'xgboost_gold_model.pkl')
    joblib.dump(final_model, model_path)
    print(f"XGBoost Model successfully saved to: {model_path}")

    # --- Logistic Regression for Trend Prediction (Up/Down) ---
    print("\nTraining Logistic Regression for Trend Prediction...")
    # Target is 1 if tomorrow's price is > today's price, else 0
    df['Trend_Target'] = (df['Target'] > df['Close']).astype(int)
    y_trend = df['Trend_Target']
    
    X_train_trend, X_test_trend, y_train_trend, y_test_trend = train_test_split(X, y_trend, test_size=0.15, shuffle=False)
    
    # Using LogisticRegression for simple binary classification
    logreg = LogisticRegression(max_iter=1000, random_state=42)
    logreg.fit(X_train_trend, y_train_trend)
    trend_preds = logreg.predict(X_test_trend)
    
    acc = accuracy_score(y_test_trend, trend_preds)
    print(f"Logistic Regression Trend Accuracy: {acc:.4f}")
    
    print(f"Training FINAL Logistic Regression on {len(X)} ALL samples...")
    final_logreg = LogisticRegression(max_iter=1000, random_state=42)
    final_logreg.fit(X, y_trend)
    
    logreg_path = os.path.join(os.path.dirname(__file__), 'logreg_gold_trend.pkl')
    joblib.dump(final_logreg, logreg_path)
    print(f"Logistic Regression successfully saved to: {logreg_path}")

if __name__ == "__main__":
    train_xgboost()
