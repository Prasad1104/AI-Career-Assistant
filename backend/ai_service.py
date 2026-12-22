
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
print("Gemini API key loaded:", bool(API_KEY))
print("Gemini API key length:", len(API_KEY) if API_KEY else 0)

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing from .env")

client = genai.Client(api_key=API_KEY)


def evaluate_interview_answer(role, question, answer):

    prompt = f"""
    You are an experienced technical interviewer.

    Evaluate this candidate's interview answer.

    Role: {role}
    Question: {question}
    Candidate Answer: {answer}

    Evaluate:
    1. Technical correctness
    2. Relevance
    3. Clarity
    4. Completeness

    Return JSON with these fields:
    score (0-100),
    feedback,
    suggestion,
    strengths,
    improvements.
    """
    response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=prompt,
    config={
        "response_mime_type": "application/json"
    }
)
    return response.text
