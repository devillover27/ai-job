import httpx
import json

data = {"text": "This is a sample resume text containing John Doe, Python, and a B.S. degree from MIT. Email: test@test.com Phone: 123-456-7890"}
try:
    response = httpx.post("http://localhost:8000/parse-resume", json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
