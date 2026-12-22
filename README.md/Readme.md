# AI Career Assistant

A full-stack career guidance application that helps candidates analyze resumes, discover matching jobs, identify skill gaps, and prepare for interviews.

## Features

- Candidate profile and skills management
- Resume upload and skill extraction
- Job matching with percentage scores
- Skill gap analysis
- Personalized learning roadmap
- Learning progress tracking
- Mock interview evaluation
- Interview history

## Tech Stack

- **Frontend:** React.js, Vite, CSS
- **Backend:** Python, FastAPI
- **Database:** SQLite, SQLAlchemy
- **API:** REST API
- **AI Integration:** Google Gemini (experimental)

## Project Structure

```text
AI-Career-Assistant/
├── Frontend/
│   └── src/
├── backend/
│   ├── main.py
│   ├── career_service.py
│   ├── ai_service.py
│   ├── database.py
│   ├── models.py
│   └── schemas.py
├── .gitignore
└── README.md
```

## Installation

### Backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment and run:

```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

## API Documentation

Open http://127.0.0.1:8000/docs

## Application

Open http://localhost:5173

## Future Improvements

- Enhanced LLM-based interview evaluation
- Live job recommendations
- Advanced resume analysis

## Author

Prasad Wagh

GitHub: https://github.com/Prasad1104