from pydantic import BaseModel, ConfigDict
from typing import Optional, List


class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    education: Optional[str] = None
    skills: Optional[List[str]] = None


class CandidateResponse(BaseModel):
    id: int
    name: str
    email: str
    education: Optional[str] = None
    skills: List[str]

    model_config = ConfigDict(from_attributes=True)


class ProgressUpdate(BaseModel):
    role: str
    skill: str
    topic: str
    completed: bool


class ProgressResponse(BaseModel):
    id: int
    candidate_id: int
    role: str
    skill: str
    topic: str
    completed: bool

    model_config = ConfigDict(from_attributes=True)
# ==========================================
# AI MOCK INTERVIEW SCHEMAS
# ==========================================

class InterviewAnswer(BaseModel):
    role: str
    question: str
    answer: str


class InterviewEvaluation(BaseModel):
    role: str
    score: int
    feedback: str
    suggestion: str
    matched_keywords: list[str] = []
    strengths: list[str] = []
    improvements: list[str] = []
