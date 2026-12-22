
# Sample job database

JOBS = [
    {
        "id": 1,
        "title": "Python Developer",
        "company": "Tech Solutions",
        "location": "Pune",
        "skills": ["Python", "SQL", "FastAPI", "Git"],
        "experience": "Fresher"
    },
    {
        "id": 2,
        "title": "Junior Software Engineer",
        "company": "Software Labs",
        "location": "Pune",
        "skills": ["Python", "Java", "SQL", "OOP"],
        "experience": "Fresher"
    },
    {
        "id": 3,
        "title": "Frontend Developer",
        "company": "Web Technologies",
        "location": "Remote",
        "skills": ["HTML", "CSS", "JavaScript", "React"],
        "experience": "Fresher"
    },
    {
        "id": 4,
        "title": "AI Developer",
        "company": "AI Innovations",
        "location": "Remote",
        "skills": ["Python", "Machine Learning", "SQL", "NumPy"],
        "experience": "Fresher"
    },
    {
        "id": 5,
        "title": "Backend Developer",
        "company": "Cloud Systems",
        "location": "Mumbai",
        "skills": ["Python", "FastAPI", "SQL", "REST API"],
        "experience": "Fresher"
    }
]


# Available skills for resume extraction
KNOWN_SKILLS = [
    "Python", "Java", "C++", "SQL", "HTML", "CSS",
    "JavaScript", "React", "FastAPI", "Git",
    "OOP", "Machine Learning", "NumPy", "Pandas",
    "REST API", "Django", "MongoDB", "MySQL"
]


def match_jobs(candidate_skills):

    candidate_skills = {
        skill.lower() for skill in candidate_skills
    }

    results = []

    for job in JOBS:

        required_skills = {
            skill.lower() for skill in job["skills"]
        }

        matched = candidate_skills.intersection(
            required_skills
        )

        missing = required_skills - candidate_skills

        percentage = (
            len(matched) / len(required_skills) * 100
            if required_skills else 0
        )

        results.append({
            **job,
            "matched_skills": sorted(matched),
            "missing_skills": sorted(missing),
            "match_percentage": round(percentage, 2)
        })

    return sorted(
        results,
        key=lambda item: item["match_percentage"],
        reverse=True
    )


def extract_skills(resume_text):

    found_skills = []

    text = resume_text.lower()

    for skill in KNOWN_SKILLS:
        if skill.lower() in text:
            found_skills.append(skill)

    return found_skills


def generate_interview_questions(role):

    questions = {
        "Python Developer": [
            "What are Python lists and tuples?",
            "Explain OOP concepts in Python.",
            "What is the difference between a list and dictionary?",
            "What are Python decorators?",
            "Explain exception handling."
        ],

        "Frontend Developer": [
            "What is HTML?",
            "Explain CSS Flexbox.",
            "What is JavaScript?",
            "What are React components?",
            "What is the use of React hooks?"
        ],

        "Backend Developer": [
            "What is an API?",
            "What is FastAPI?",
            "Explain HTTP methods.",
            "What is SQL?",
            "What is authentication?"
        ],

        "AI Developer": [
            "What is Machine Learning?",
            "Explain supervised learning.",
            "What is NumPy?",
            "What is an LLM?",
            "What is Retrieval Augmented Generation?"
        ]
    }

    return questions.get(
        role,
        [
            "Tell me about yourself.",
            "Explain your final-year project.",
            "What are your technical skills?",
            "Why should we hire you?",
            "What are your career goals?"
        ]
    )
LEARNING_ROADMAPS = {
    "numpy": [
        "Create arrays and explore their shapes",
        "Practice indexing and slicing",
        "Learn broadcasting and vectorized operations",
        "Practice basic statistics with NumPy"
    ],
    "oop": [
        "Create classes and objects in Python",
        "Practice constructors and instance methods",
        "Learn inheritance and polymorphism",
        "Build a small class-based project"
    ]
}


def generate_learning_roadmap(missing_skills):
    roadmap = []

    for skill in missing_skills:
        topics = LEARNING_ROADMAPS.get(
            skill.lower(),
            [
                f"Learn the basics of {skill}",
                f"Solve beginner exercises using {skill}",
                f"Build a small project using {skill}"
            ]
        )

        roadmap.append({
            "skill": skill,
            "topics": topics
        })

    return roadmap
# ==========================================
# AI MOCK INTERVIEW - ANSWER EVALUATION
# ==========================================

def evaluate_answer(role: str, question: str, answer: str):

    if not answer.strip():
        return {
            "score": 0,
            "feedback": "Please provide an answer.",
            "suggestion": "Write your answer before submitting."
        }

    answer = answer.strip().lower()
    question = question.strip().lower()

    words = answer.split()

    stop_words = {
        "what", "is", "are", "the", "a", "an",
        "in", "of", "to", "and", "or", "how",
        "do", "does", "explain", "difference",
        "between", "with", "for", "why", "can"
    }

    question_keywords = {
        word.strip("?,.!")
        for word in question.split()
        if word.strip("?,.!") not in stop_words
    }

    matched_keywords = [
        word for word in question_keywords
        if word in answer
    ]

    score = 0

    # Answer length
    if len(words) >= 5:
        score += 20

    if len(words) >= 15:
        score += 20

    if len(words) >= 30:
        score += 10

    # Question relevance
    if question_keywords:
        score += int(
            40 * len(matched_keywords) / len(question_keywords)
        )

    # Example usage
    if "example" in answer or "for instance" in answer:
        score += 10

    score = min(score, 100)

    # Generate feedback
    if score >= 80:
        feedback = "Good coverage of the question."
        suggestion = "Add a practical example to strengthen your answer."

    elif score >= 50:
        feedback = "Your answer covers some relevant concepts."
        suggestion = "Explain the technical concepts in more detail."

    else:
        feedback = "Your answer needs more detail."
        suggestion = "Explain the concept clearly with an example."

    return {
        "role": role,
        "score": score,
        "feedback": feedback,
        "suggestion": suggestion,
        "matched_keywords": matched_keywords
    }