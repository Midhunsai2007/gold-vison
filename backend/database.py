import os
from dotenv import load_dotenv
from supabase import create_client, Client
import sqlite3
import json

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

supabase: Client | None = None

if SUPABASE_URL and SUPABASE_KEY:
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    print("Connected to Supabase")
else:
    print("SUPABASE_URL or SUPABASE_KEY not found. Using local mock/SQLite for development.")
    # Fallback to local SQLite for initial development
    conn = sqlite3.connect("local_goldvision.db", check_same_thread=False)
    cursor = conn.cursor()
    # Create basic tables
    cursor.executescript('''
        CREATE TABLE IF NOT EXISTS gold_prices (
            id TEXT PRIMARY KEY,
            date TEXT UNIQUE NOT NULL,
            open REAL,
            high REAL,
            low REAL,
            close REAL,
            volume INTEGER
        );
        CREATE TABLE IF NOT EXISTS predictions (
            id TEXT PRIMARY KEY,
            date TEXT NOT NULL,
            predicted_price REAL NOT NULL,
            model_used TEXT NOT NULL,
            accuracy REAL
        );
    ''')
    conn.commit()

def get_db():
    return supabase if supabase else conn
