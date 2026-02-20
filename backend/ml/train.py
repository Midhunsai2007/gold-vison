import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import joblib

def train_xgboost():
    print("Loading data...")
    try:
        df = pd.read_csv('gold_data.csv')
    except FileNotFoundError:
        print("Run data_gather.py first!")
        return
        
    df['Date'] = pd.to_datetime(df['Date'])
    df = df.sort_values('Date')
    
    # Target is tomorrow's close price
    df['Target'] = df['Close'].shift(-1)
    df = df.dropna()
    
    features = ['Open', 'High', 'Low', 'Close', 'Volume', 'MA_7', 'MA_30', 'RSI', 'Close_lag_1', 'Close_lag_7']
    X = df[features]
    y = df['Target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    
    print("Training XGBoost Regressor...")
    model = xgb.XGBRegressor(n_estimators=100, learning_rate=0.1, max_depth=5)
    model.fit(X_train, y_train)
    
    preds = model.predict(X_test)
    
    rmse = mean_squared_error(y_test, preds, squared=False)
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)
    
    print(f"Model Evaluation Metrics:")
    print(f"RMSE: {rmse:.2f}")
    print(f"MAE: {mae:.2f}")
    print(f"R² Score: {r2:.4f}")
    
    joblib.dump(model, 'xgboost_gold_model.pkl')
    print("Model saved as xgboost_gold_model.pkl")

if __name__ == "__main__":
    train_xgboost()
