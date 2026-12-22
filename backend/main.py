
from database import engine, Base, get_db, SessionLocal
from fastapi import FastAPI, Depends, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from io import BytesIO
import json
from ai_service import evaluate_interview_answer
from models import Candidate, LearningProgress, InterviewHistory

from schemas import (
    CandidateUpdate,
    CandidateResponse,
    ProgressUpdate,
    ProgressResponse,
    InterviewAnswer,
    InterviewEvaluation
)
from career_service import (
    JOBS,
    match_jobs,
    extract_skills,
    generate_interview_questions,
    generate_learning_roadmap
)

from pypdf import PdfReader
from docx import Document

# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(title="AI Career Assistant API")


# Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Create default candidate
@app.on_event("startup")
def create_default_candidate():
    db = SessionLocal()

    try:
        candidate = db.query(Candidate).first()

        if not candidate:
            candidate = Candidate(
                name="Prasad",
                email="prasad@example.com",
                education="B.Tech in AI & Data Science",
                skills=["Python", "SQL", "HTML"]
            )

            db.add(candidate)
            db.commit()

    finally:
        db.close()


@app.get("/")
def home():
    return {
        "message": "AI Career Assistant API is running"
    }


# Get candidate profile
@app.get("/api/profile", response_model=CandidateResponse)
def get_profile(db: Session = Depends(get_db)):

    candidate = db.query(Candidate).first()

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found"
        )

    return candidate


# Update candidate profile
@app.put("/api/profile", response_model=CandidateResponse)
def update_profile(
    data: CandidateUpdate,
    db: Session = Depends(get_db)
):

    candidate = db.query(Candidate).first()

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found"
        )

    updates = data.model_dump(exclude_unset=True)

    for key, value in updates.items():

        if isinstance(value, str):
            value = value.strip()

            if not value:
                raise HTTPException(
                    status_code=400,
                    detail=f"{key} cannot be empty"
                )

        if key == "skills" and value is not None:
            value = list(dict.fromkeys(
                skill.strip()
                for skill in value
                if skill.strip()
            ))

        setattr(candidate, key, value)

    db.commit()
    db.refresh(candidate)

    return candidate


# Get available jobs
@app.get("/api/jobs")
def get_jobs():
    return JOBS


# Match jobs with candidate skills
@app.get("/api/jobs/matches")
def get_job_matches(db: Session = Depends(get_db)):

    candidate = db.query(Candidate).first()

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found"
        )

    return match_jobs(candidate.skills or [])


# Skill gap analysis
@app.get("/api/skill-gap")
def get_skill_gap(
    role: str,
    db: Session = Depends(get_db)
):

    candidate = db.query(Candidate).first()

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found"
        )

    jobs = match_jobs(candidate.skills or [])

    job = next(
        (
            item for item in jobs
            if item["title"].lower() == role.lower()
        ),
        None
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job role not found"
        )

    roadmap = generate_learning_roadmap(
        job["missing_skills"]
    )

    return {
        "role": job["title"],
        "matched_skills": job["matched_skills"],
        "missing_skills": job["missing_skills"],
        "match_percentage": job["match_percentage"],
        "learning_roadmap": roadmap
    }


# Resume upload and analysis
@app.post("/api/resume/upload")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    filename = file.filename or ""
    extension = filename.lower().rsplit(".", 1)[-1]

    if extension not in ["pdf", "txt", "docx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, TXT and DOCX files are supported"
        )

    content = await file.read()

    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Resume must be smaller than 5 MB"
        )

    try:

        if extension == "pdf":

            reader = PdfReader(BytesIO(content))

            resume_text = "\n".join(
                page.extract_text() or ""
                for page in reader.pages
            )

        elif extension == "docx":

            document = Document(BytesIO(content))

            resume_text = "\n".join(
                paragraph.text
                for paragraph in document.paragraphs
            )

        else:
            resume_text = content.decode("utf-8")

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read this resume file"
        )

    candidate = db.query(Candidate).first()

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found"
        )

    skills = extract_skills(resume_text)

    candidate.resume_text = resume_text

    candidate.skills = list(dict.fromkeys(
        (candidate.skills or []) + skills
    ))

    db.commit()
    db.refresh(candidate)

    return {
        "message": "Resume analyzed successfully",
        "extracted_skills": skills,
        "candidate_skills": candidate.skills
    }


# Generate interview questions
@app.get("/api/interview/questions")
def interview_questions(role: str):

    return {
        "role": role,
        "questions": generate_interview_questions(role)
    }


# ---------------------------------------
# NEW FEATURE: Learning Progress Tracker
# ---------------------------------------


# Save or update learning progress
@app.post("/api/progress", response_model=ProgressResponse)
def save_progress(
    progress: ProgressUpdate,
    db: Session = Depends(get_db)
):

    candidate = db.query(Candidate).first()

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found"
        )

    existing_progress = db.query(LearningProgress).filter(
        LearningProgress.candidate_id == candidate.id,
        LearningProgress.role == progress.role,
        LearningProgress.skill == progress.skill,
        LearningProgress.topic == progress.topic
    ).first()

    if existing_progress:

        existing_progress.completed = int(progress.completed)

    else:

        existing_progress = LearningProgress(
            candidate_id=candidate.id,
            role=progress.role,
            skill=progress.skill,
            topic=progress.topic,
            completed=int(progress.completed)
        )

        db.add(existing_progress)

    db.commit()
    db.refresh(existing_progress)

    return existing_progress


# Get saved learning progress
@app.get("/api/progress", response_model=list[ProgressResponse])
def get_progress(
    role: str,
    db: Session = Depends(get_db)
):

    candidate = db.query(Candidate).first()

    if not candidate:
        return []

    progress = db.query(LearningProgress).filter(
        LearningProgress.candidate_id == candidate.id,
        LearningProgress.role == role
    ).all()

    return progress
# ==========================================
# MOCK INTERVIEW - EVALUATE ANSWER
# ==========================================

# ==========================================
# MOCK INTERVIEW - EVALUATE ANSWER
# ==========================================

@app.get("/api/interview/history")
def get_interview_history(db: Session = Depends(get_db)):

    history = db.query(InterviewHistory).order_by(
        InterviewHistory.id.desc()
    ).all()

    return [
        {
            "id": item.id,
            "role": item.role,
            "question": item.question,
            "answer": item.answer,
            "score": item.score,
            "feedback": item.feedback,
            "suggestion": item.suggestion,
            "created_at": item.created_at
        }
        for item in history
    ]


# ==========================================
# AI MOCK INTERVIEW - GEMINI EVALUATION
# ==========================================

@app.post(
    "/api/interview/evaluate",
    response_model=InterviewEvaluation
)
def evaluate_interview(
    data: InterviewAnswer,
    db: Session = Depends(get_db)
):

    if not data.answer.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide an answer."
        )

    try:
        ai_result = evaluate_interview_answer(
            data.role,
            data.question,
            data.answer
        )

        result = json.loads(ai_result)

        score = max(0, min(100, int(result["score"])))

        history = InterviewHistory(
            role=data.role,
            question=data.question,
            answer=data.answer,
            score=score,
            feedback=result["feedback"],
            suggestion=result["suggestion"]
        )

        db.add(history)
        db.commit()
        db.refresh(history)

        return {
            "role": data.role,
            "score": score,
            "feedback": result["feedback"],
            "suggestion": result["suggestion"],
            "matched_keywords": [],
            "strengths": result.get("strengths", []),
            "improvements": result.get("improvements", [])
        }

    except json.JSONDecodeError:
        db.rollback()
        raise HTTPException(
            status_code=502,
            detail="Invalid AI response."
        )

    except HTTPException:
        raise

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=502,
            detail=f"Interview evaluation failed: {str(e)}"
        )
