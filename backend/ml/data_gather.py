import pandas as pd
import numpy as np
import os
from datetime import datetime

def process_local_gold_data():
    """
    Reads the local Gold_Price.csv, standardizes to 1-gram prices,
    and engineers high-quality financial features for ML.
    """
    base_dir = os.path.dirname(os.path.dirname(__file__))
    csv_path = os.path.join(base_dir, 'data', 'Gold_Price.csv')
    
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} not found.")
        return None
        
    df = pd.read_csv(csv_path)
    
    # Clean and sort Date
    df['Date'] = pd.to_datetime(df['Date'])
    df = df.sort_values('Date', ascending=True).reset_index(drop=True)
    
    # The CSV prices are for 10 grams. Convert to 1 gram for consistency with dashboard.
    for col in ['Price', 'Open', 'High', 'Low']:
        df[col] = df[col].astype(float) / 10.0
        
    # Standardize column naming for the model
    df.rename(columns={'Price': 'Close'}, inplace=True)
    
    # Feature Engineering (Improving Data Quality for better predictions)
    # 1. Moving Averages
    df['MA_7'] = df['Close'].rolling(window=7).mean()
    df['MA_14'] = df['Close'].rolling(window=14).mean()
    df['MA_30'] = df['Close'].rolling(window=30).mean()
    
    # 2. Daily Returns and Volatility
    df['Daily_Return'] = df['Close'].pct_change()
    df['Volatility_14'] = df['Daily_Return'].rolling(window=14).std()
    
    # 3. Relative Strength Index (RSI)
    delta = df['Close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df['RSI'] = 100 - (100 / (1 + rs))
    
    # 4. MACD (Moving Average Convergence Divergence)
    exp1 = df['Close'].ewm(span=12, adjust=False).mean()
    exp2 = df['Close'].ewm(span=26, adjust=False).mean()
    df['MACD'] = exp1 - exp2
    df['MACD_Signal'] = df['MACD'].ewm(span=9, adjust=False).mean()
    
    # 5. Lag Features (What were prices N days ago to predict tomorrow)
    df['Close_lag_1'] = df['Close'].shift(1)
    df['Close_lag_3'] = df['Close'].shift(3)
    df['Close_lag_7'] = df['Close'].shift(7)
    
    # Drop rows with NaN values created by rolling windows/shifts
    df.dropna(inplace=True)
    
    output_path = os.path.join(os.path.dirname(__file__), 'processed_gold_data.csv')
    df.to_csv(output_path, index=False)
    print(f"Successfully processed {len(df)} records with enhanced features.")
    print(f"Saved to {output_path}")
    return df

if __name__ == "__main__":
    process_local_gold_data()
