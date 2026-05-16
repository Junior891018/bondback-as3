import os
import requests
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")


def get_supabase_headers():
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise ValueError("Missing SUPABASE_URL or SUPABASE_KEY in backend/.env file")

    return {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }


def insert_record(table_name: str, data: dict):
    url = f"{SUPABASE_URL}/rest/v1/{table_name}"
    headers = get_supabase_headers()

    response = requests.post(url, headers=headers, json=data)

    if response.status_code not in [200, 201]:
        raise Exception(f"Supabase insert error: {response.status_code} - {response.text}")

    return response.json()


def get_records(table_name: str):
    url = f"{SUPABASE_URL}/rest/v1/{table_name}?select=*&order=created_at.desc"
    headers = get_supabase_headers()

    response = requests.get(url, headers=headers)

    if response.status_code != 200:
        raise Exception(f"Supabase read error: {response.status_code} - {response.text}")

    return response.json()