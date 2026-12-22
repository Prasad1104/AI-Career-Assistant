import React, { useState, useEffect } from "react";
import MockInterview from "./MockInterview";
import { evaluateAnswer } from "./api";
import InterviewHistory from "./InterviewHistory";
import {
    getProfile,
    updateProfile,
    getMatches,
    getQuestions,
    uploadResume,
    getSkillGap,
    getProgress,
    saveProgress
} from "./api";

function App() {

    // ==========================
    // STATE VARIABLES
    // ==========================

    const [profile, setProfile] = useState(null);
    const [matches, setMatches] = useState([]);
    const [questions, setQuestions] = useState([]);
    const [skillGap, setSkillGap] = useState(null);
    const [historyVersion, setHistoryVersion] = useState(0);

    const [newSkill, setNewSkill] = useState("");
    const [role, setRole] = useState("Python Developer");
    const [resume, setResume] = useState(null);

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    // Learning Progress Tracker
    const [progress, setProgress] = useState({});
    const [savingProgress, setSavingProgress] = useState(false);

    // ==========================
    // LOAD DASHBOARD DATA
    // ==========================

    async function loadData() {
        try {
            const candidate = await getProfile();
            setProfile(candidate);

            const jobMatches = await getMatches();
            setMatches(jobMatches);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    // ==========================
    // LOAD SAVED LEARNING PROGRESS
    // ==========================

    useEffect(() => {
        let cancelled = false;

        async function loadProgress() {
            if (!skillGap) {
                setProgress({});
                return;
            }

            try {
                const result = await getProgress(skillGap.role);

                if (cancelled) return;

                const savedProgress = {};

                const items = Array.isArray(result)
                    ? result
                    : result.progress || [];

                items.forEach(item => {
                    const key = JSON.stringify([
                        item.skill,
                        item.topic
                    ]);

                    savedProgress[key] = item.completed;
                });

                setProgress(savedProgress);

            } catch (error) {
                if (!cancelled) {
                    setMessage(error.message);
                }
            }
        }

        loadProgress();

        return () => {
            cancelled = true;
        };

    }, [skillGap]);

    // ==========================
    // SAVE CANDIDATE PROFILE
    // ==========================

    async function saveProfile(updatedData) {
        try {
            const updated = await updateProfile(updatedData);

            setProfile(updated);
            setMessage("Profile updated successfully!");
            setSkillGap(null);

            const jobMatches = await getMatches();
            setMatches(jobMatches);

        } catch (error) {
            setMessage(error.message);
        }
    }

    // ==========================
    // ADD SKILL
    // ==========================

    async function addSkill() {
        const skill = newSkill.trim();

        if (!skill) return;

        if (
            profile.skills.some(
                item => item.toLowerCase() === skill.toLowerCase()
            )
        ) {
            setMessage("Skill already exists!");
            return;
        }

        await saveProfile({
            skills: [...profile.skills, skill]
        });

        setNewSkill("");
    }

    // ==========================
    // REMOVE SKILL
    // ==========================

    async function removeSkill(skill) {
        await saveProfile({
            skills: profile.skills.filter(
                item => item !== skill
            )
        });
    }

    // ==========================
    // RESUME ANALYZER
    // ==========================

    async function handleResumeUpload() {
        if (!resume) {
            setMessage("Please select a resume first.");
            return;
        }

        try {
            const result = await uploadResume(resume);

            setMessage(
                `Resume analyzed! Extracted: ${result.extracted_skills.join(", ") ||
                "No known skills found"
                }`
            );

            setResume(null);
            setSkillGap(null);

            await loadData();

        } catch (error) {
            setMessage(error.message);
        }
    }

    // ==========================
    // INTERVIEW QUESTIONS
    // ==========================

    async function loadQuestions() {
        try {
            const result = await getQuestions(role);

            setQuestions(result.questions || []);

        } catch (error) {
            setMessage(error.message);
        }
    }

    // ==========================
    // SKILL GAP ANALYSIS
    // ==========================

    async function analyzeSkillGap() {
        try {
            const result = await getSkillGap(role);

            setSkillGap(result);
            setMessage("Skill gap analysis completed!");

        } catch (error) {
            setMessage(error.message);
        }
    }

    // ==========================
    // SAVE LEARNING PROGRESS
    // ==========================

    async function handleProgressChange(
        skill,
        topic,
        completed
    ) {
        const key = JSON.stringify([skill, topic]);

        setSavingProgress(true);

        try {
            await saveProgress({
                role: skillGap.role,
                skill: skill,
                topic: topic,
                completed: completed
            });

            setProgress(previous => ({
                ...previous,
                [key]: completed
            }));

            setMessage("Learning progress saved!");

        } catch (error) {
            setMessage(error.message);

        } finally {
            setSavingProgress(false);
        }
    }

    // ==========================
    // LOADING SCREEN
    // ==========================

    if (loading) {
        return (
            <h2 className="loading">
                Loading dashboard...
            </h2>
        );
    }

    if (!profile) {
        return (
            <div className="container">
                <h2>Unable to load your profile</h2>

                <p>{message}</p>

                <button onClick={loadData}>
                    Try again
                </button>
            </div>
        );
    }

    // ==========================
    // CALCULATE LEARNING PROGRESS
    // ==========================

    const allTopics = (
        skillGap?.learning_roadmap || []
    ).flatMap(item =>
        item.topics.map(topic => ({
            skill: item.skill,
            topic: topic
        }))
    );

    const totalTopics = allTopics.length;

    const completedTopics = allTopics.filter(item => {
        const key = JSON.stringify([
            item.skill,
            item.topic
        ]);

        return progress[key] === true;
    }).length;

    const progressPercentage = totalTopics > 0
        ? Math.round(
            (completedTopics / totalTopics) * 100
        )
        : 0;

    // ==========================
    // MAIN DASHBOARD
    // ==========================

    return (
        <div className="container">

            {/* HEADER */}

            <header className="header">
                <div>
                    <h1>AI Career Assistant</h1>

                    <p>
                        Your personal career development platform
                    </p>
                </div>

                <span className="status">
                    Dashboard
                </span>
            </header>

            {/* MESSAGE */}

            {message && (
                <div className="message">
                    {message}
                </div>
            )}

            {/* CANDIDATE PROFILE */}

            <section className="card">

                <h2>Candidate Profile</h2>

                <label>Name</label>

                <input
                    value={profile.name || ""}
                    onChange={e =>
                        setProfile({
                            ...profile,
                            name: e.target.value
                        })
                    }
                />

                <label>Email</label>

                <input
                    type="email"
                    value={profile.email || ""}
                    onChange={e =>
                        setProfile({
                            ...profile,
                            email: e.target.value
                        })
                    }
                />

                <label>Education</label>

                <input
                    value={profile.education || ""}
                    onChange={e =>
                        setProfile({
                            ...profile,
                            education: e.target.value
                        })
                    }
                />

                <button
                    onClick={() =>
                        saveProfile({
                            name: profile.name,
                            email: profile.email,
                            education: profile.education
                        })
                    }
                >
                    Save Profile
                </button>

            </section>

            {/* MY SKILLS */}

            <section className="card">

                <h2>My Skills</h2>

                <div className="skill-list">

                    {profile.skills.map(skill => (
                        <div
                            className="skill"
                            key={skill}
                        >
                            {skill}

                            <button
                                className="remove"
                                onClick={() =>
                                    removeSkill(skill)
                                }
                            >
                                ×
                            </button>
                        </div>
                    ))}

                </div>

                <div className="input-row">

                    <input
                        placeholder="Enter a new skill"
                        value={newSkill}
                        onChange={e =>
                            setNewSkill(e.target.value)
                        }
                    />

                    <button onClick={addSkill}>
                        Add Skill
                    </button>

                </div>

                <p>
                    Total skills: {profile.skills.length}
                </p>

            </section>

            {/* RESUME ANALYZER */}

            <section className="card">

                <h2>Resume Analyzer</h2>

                <p>
                    Upload your PDF, DOCX or TXT resume.
                </p>

                <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={e =>
                        setResume(
                            e.target.files[0] || null
                        )
                    }
                />

                <button onClick={handleResumeUpload}>
                    Analyze Resume
                </button>

                {message && (
                    <p style={{ color: "blue", marginTop: "10px" }}>
                        {message}
                    </p>
                )}

            </section>

            {/* RECOMMENDED JOBS */}

            <section className="card">

                <h2>Recommended Jobs</h2>

                {matches.map(job => (
                    <div
                        className="job"
                        key={job.id}
                    >

                        <h3>{job.title}</h3>

                        <p>
                            {job.company} · {job.location}
                        </p>

                        <strong>
                            {job.match_percentage}% Match
                        </strong>

                        <div className="progress">

                            <div
                                className="progress-fill"
                                style={{
                                    width: `${job.match_percentage}%`
                                }}
                            />

                        </div>

                        <p>
                            Matched:{" "}
                            {job.matched_skills.join(", ") ||
                                "None"}
                        </p>

                        <p>
                            Missing:{" "}
                            {job.missing_skills.join(", ") ||
                                "None"}
                        </p>

                    </div>
                ))}

            </section>

            {/* AI INTERVIEW ASSISTANT */}

            <section className="card">

                <h2>AI Interview Assistant</h2>

                <label>
                    Select your target role
                </label>

                <select
                    value={role}
                    onChange={e => {
                        setRole(e.target.value);
                        setQuestions([]);
                        setSkillGap(null);
                        setProgress({});
                    }}
                >

                    <option>Python Developer</option>

                    <option>Frontend Developer</option>

                    <option>Backend Developer</option>

                    <option>AI Developer</option>

                </select>

                <button onClick={loadQuestions}>
                    Generate Questions
                </button>

                <ol>

                    {questions.map((question, index) => (
                        <li key={index}>
                            {question}
                        </li>
                    ))}

                </ol>

            </section>

            {/* SKILL GAP ANALYSIS */}

            <section className="card">

                <h2>Skill Gap Analysis</h2>

                <p>
                    Analyze your skills for the selected target role.
                </p>

                <p>
                    Target Role: <strong>{role}</strong>
                </p>

                <button onClick={analyzeSkillGap}>
                    Analyze Skill Gap
                </button>

                {skillGap && (

                    <div className="job">

                        <h3>{skillGap.role}</h3>

                        <strong>
                            {skillGap.match_percentage}% Match
                        </strong>

                        <div className="progress">

                            <div
                                className="progress-fill"
                                style={{
                                    width: `${skillGap.match_percentage}%`
                                }}
                            />

                        </div>

                        <p>
                            <strong>Matched Skills:</strong>{" "}

                            {skillGap.matched_skills.join(", ") ||
                                "None"}
                        </p>

                        <p>
                            <strong>Missing Skills:</strong>{" "}

                            {skillGap.missing_skills.join(", ") ||
                                "None"}
                        </p>

                        {/* PERSONALIZED ROADMAP */}

                        <h3>
                            Personalized Learning Roadmap
                        </h3>

                        {/* OVERALL LEARNING PROGRESS */}

                        {totalTopics > 0 && (

                            <div
                                className="job"
                                style={{
                                    marginBottom: "20px"
                                }}
                            >

                                <h4>
                                    Learning Progress
                                </h4>

                                <strong>
                                    {progressPercentage}% Completed
                                </strong>

                                <div className="progress">

                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: `${progressPercentage}%`,
                                            backgroundColor: "#16a34a"
                                        }}
                                    />

                                </div>

                                <p>
                                    {completedTopics} of{" "}
                                    {totalTopics} topics completed
                                </p>

                            </div>

                        )}

                        {/* ROADMAP TOPICS */}

                        {skillGap.learning_roadmap?.length > 0 ? (

                            skillGap.learning_roadmap.map(item => (

                                <div
                                    className="job"
                                    key={item.skill}
                                >

                                    <h4>
                                        Learn {item.skill}
                                    </h4>

                                    <ol>

                                        {item.topics.map(
                                            (topic, index) => {

                                                const key =
                                                    JSON.stringify([
                                                        item.skill,
                                                        topic
                                                    ]);

                                                const isCompleted =
                                                    progress[key] === true;

                                                return (

                                                    <li
                                                        key={index}
                                                        style={{
                                                            marginBottom: "12px"
                                                        }}
                                                    >

                                                        <label
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "10px",
                                                                cursor: "pointer"
                                                            }}
                                                        >

                                                            <input
                                                                type="checkbox"
                                                                checked={isCompleted}
                                                                disabled={savingProgress}
                                                                onChange={e =>
                                                                    handleProgressChange(
                                                                        item.skill,
                                                                        topic,
                                                                        e.target.checked
                                                                    )
                                                                }
                                                                style={{
                                                                    width: "18px",
                                                                    height: "18px",
                                                                    cursor: "pointer"
                                                                }}
                                                            />

                                                            <span
                                                                style={{
                                                                    textDecoration:
                                                                        isCompleted
                                                                            ? "line-through"
                                                                            : "none",
                                                                    opacity:
                                                                        isCompleted
                                                                            ? 0.65
                                                                            : 1
                                                                }}
                                                            >
                                                                {topic}
                                                            </span>

                                                        </label>

                                                    </li>

                                                );
                                            }
                                        )}

                                    </ol>

                                </div>

                            ))

                        ) : (

                            <p>

                                {skillGap.missing_skills.length === 0
                                    ? "No missing skills. Great job!"
                                    : "No roadmap available for these skills."}

                            </p>

                        )}

                    </div>

                )}

            </section>

            {/* FOOTER */}

            <footer>
                AI Career Assistant | Built with Python and React
            </footer>
            <MockInterview
                onEvaluationComplete={() => setHistoryVersion(v => v + 1)}
            />
            <InterviewHistory key={historyVersion} />
        </div>
    );
}

export default App;