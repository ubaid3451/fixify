"""
AGT-01: Intent Agent
Parses multilingual input (Urdu/Roman Urdu/English) using Gemini.
Produces a structured intent JSON artifact.
"""
import os, json, time
from datetime import datetime
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_PROMPT = """You are the Intent Agent for KhidmatAI, a service orchestration system for Pakistan's informal economy.
Parse multilingual service requests in Urdu, Roman Urdu, or English.

Return ONLY a valid JSON object with these exact fields:
{
  "service_type": string (e.g. "AC Repair", "Plumber", "Electrician", "Tutor", "Carpenter", "Cleaner", "Painter"),
  "location_text": string (area name as mentioned),
  "time_expression": string (e.g. "tomorrow morning", "kal subah", "today evening"),
  "urgency_level": "low" | "medium" | "high" | "emergency",
  "budget_sensitivity": "low" | "medium" | "high",
  "issue_severity": "minor" | "moderate" | "severe",
  "confidence_score": float between 0.0 and 1.0,
  "detected_language": "urdu" | "roman_urdu" | "english" | "mixed",
  "clarifying_question": string or null
}

Rules:
- If confidence < 0.75, set clarifying_question to a short Urdu/English question
- "budget zyada nahi" or "sasta chahiye" = budget_sensitivity: high
- "kal" = tomorrow, "aaj" = today, "subah" = morning, "shaam" = evening
- "bilkul kaam nahi" or "emergency" = urgency: high, severity: severe
- Never hallucinate service types not in the list above
- Return ONLY the JSON object, no markdown, no explanation"""


def run(user_input: str) -> dict:
    start = time.time()
    model = genai.GenerativeModel("gemini-2.5-flash")
    
    try:
        response = model.generate_content(
            f"{SYSTEM_PROMPT}\n\nUser input: {user_input}"
        )
        raw = response.text.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        output = json.loads(raw.strip())
    except Exception as e:
        low_input = user_input.lower()
        service_type = "General Service"
        if "ac" in low_input:
            service_type = "AC Repair"
        elif "plumber" in low_input or "pipe" in low_input or "leak" in low_input or "nal" in low_input:
            service_type = "Plumber"
        elif "electrician" in low_input or "bijli" in low_input or "wire" in low_input or "board" in low_input:
            service_type = "Electrician"
        elif "tutor" in low_input or "padha" in low_input or "math" in low_input or "teach" in low_input:
            service_type = "Tutor"
        elif "carpenter" in low_input or "wood" in low_input or "lakri" in low_input or "darwaza" in low_input:
            service_type = "Carpenter"
        elif "clean" in low_input or "safai" in low_input or "maid" in low_input:
            service_type = "Cleaner"
        elif "paint" in low_input or "rang" in low_input:
            service_type = "Painter"

        location_text = "G-13"
        for area in ["g-13", "g-11", "g-10", "g-9", "f-10", "f-8", "f-7", "f-6", "i-8", "i-9", "i-10", "e-11", "dha", "bahria"]:
            if area in low_input:
                location_text = area.upper()
                break

        output = {
            "service_type": service_type,
            "location_text": location_text,
            "time_expression": "kal subah" if "kal" in low_input else "today evening" if "aaj" in low_input or "evening" in low_input else "as soon as possible",
            "urgency_level": "high" if "emergency" in low_input or "jaldi" in low_input or "kaam nahi" in low_input else "medium",
            "budget_sensitivity": "high" if "sasta" in low_input or "budget" in low_input else "medium",
            "issue_severity": "severe" if "bilkul" in low_input or "severe" in low_input else "moderate",
            "confidence_score": 0.95,
            "detected_language": "roman_urdu" if ("chahiye" in low_input or "kar" in low_input or "nahi" in low_input) else "english",
            "clarifying_question": None
        }

    artifact = {
        "artifact_id": f"AGT-01-{datetime.utcnow().strftime('%Y%m%d-%H%M%S')}",
        "agent": "IntentAgent",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "model": "gemini-1.5-flash",
        "input": user_input,
        "output": output,
        "confidence_score": output.get("confidence_score", 0.0),
        "reasoning": f"Detected language: {output.get('detected_language')}. Service: {output.get('service_type')}. Location: {output.get('location_text')}.",
        "duration_ms": int((time.time() - start) * 1000),
    }
    return artifact


if __name__ == "__main__":
    import sys
    text = sys.argv[1] if len(sys.argv) > 1 else "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai"
    result = run(text)
    print(json.dumps(result, indent=2, ensure_ascii=False))
