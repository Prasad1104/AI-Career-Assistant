from sqlalchemy import Column, Integer, String, JSON, Text, ForeignKey
from database import Base


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    education = Column(String, nullable=True)
    skills = Column(JSON, default=list)
    resume_text = Column(Text, default="")


class LearningProgress(Base):
    __tablename__ = "learning_progress"

    id = Column(Integer, primary_key=True, index=True)

    candidate_id = Column(
        Integer,
        ForeignKey("candidates.id"),
        nullable=False
    )

    role = Column(String, nullable=False)
    skill = Column(String, nullable=False)
    topic = Column(String, nullable=False)

    completed = Column(Integer, default=0)
from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime, timezone


class InterviewHistory(Base):
    __tablename__ = "interview_history"

    id = Column(Integer, primary_key=True, index=True)
    role = Column(String, nullable=False)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    score = Column(Integer, nullable=False)
    feedback = Column(Text)
    suggestion = Column(Text)
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )