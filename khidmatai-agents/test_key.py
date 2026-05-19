import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
print(f"Using API key: {api_key[:8]}...{api_key[-5:] if api_key else ''}")
genai.configure(api_key=api_key)

models_to_test = [
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-2.5-flash",
    "gemini-2.5-pro",
]

for m in models_to_test:
    try:
        model = genai.GenerativeModel(m)
        response = model.generate_content("Hello, respond in one word.")
        print(f"Model {m}: SUCCESS - {response.text.strip()}")
    except Exception as e:
        print(f"Model {m}: FAILED - {e}")
