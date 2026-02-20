import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta

def fetch_historical_gold_data(years=2):
    """
    Fetches historical gold data (GC=F is Gold Futures on Yahoo Finance)
    """
    ticker = 'GC=F'
    end_date = datetime.now()
    start_date = end_date - timedelta(days=years * 365)
    
    data = yf.download(ticker, start=start_date.strftime('%Y-%m-%d'), end=end_date.strftime('%Y-%m-%d'))
    
    # Clean data
    df = data.copy()
    df.reset_index(inplace=True)
    df.columns = [c[0] if isinstance(c, tuple) else c for c in df.columns]
    
    # Select columns
    df = df[['Date', 'Open', 'High', 'Low', 'Close', 'Volume']]
    df['Date'] = pd.to_datetime(df['Date'])
    df.dropna(inplace=True)
    
    # Calculate indicators
    df['MA_7'] = df['Close'].rolling(window=7).mean()
    df['MA_30'] = df['Close'].rolling(window=30).mean()
    
    # RSI
    delta = df['Close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df['RSI'] = 100 - (100 / (1 + rs))
    
    # Lag features
    df['Close_lag_1'] = df['Close'].shift(1)
    df['Close_lag_7'] = df['Close'].shift(7)
    
    df.dropna(inplace=True)
    return df

if __name__ == "__main__":
    df = fetch_historical_gold_data()
    print(f"Fetched {len(df)} records. Columns: {df.columns}")
    df.to_csv('gold_data.csv', index=False)
