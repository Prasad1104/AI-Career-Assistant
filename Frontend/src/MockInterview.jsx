
import React, { useState } from "react";
import { evaluateAnswer } from "./api";

function MockInterview({ onEvaluationComplete }) {
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleEvaluate = async () => {
        if (!question.trim() || !answer.trim()) {
            setError("Please enter a question and answer.");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const data = await evaluateAnswer({
                role: "Python Developer",
                question,
                answer
            });

            setResult(data);
            onEvaluationComplete?.();

        } catch (err) {
            setError(err.message || "Evaluation failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="card">
            <h2>Mock Interview Evaluation</h2>

            <label>Interview Question</label>
            <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Enter your interview question"
                rows={3}
            />

            <label>Your Answer</label>
            <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Write your interview answer here"
                rows={5}
            />

            <button
                onClick={handleEvaluate}
                disabled={loading}
            >
                {loading ? "Evaluating..." : "Evaluate Answer"}
            </button>

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {result && (
                <div className="evaluation-card">
                    <h3>Evaluation Result</h3>

                    <h2>Score: {result.score}/100</h2>

                    <p><strong>Role:</strong> {result.role}</p>

                    <p><strong>Feedback:</strong> {result.feedback}</p>

                    <p><strong>Suggestion:</strong> {result.suggestion}</p>

                    <p>
                        <strong>Strengths:</strong>
                    </p>
                    <ul>
                        {result.strengths?.map((item, index) => (
                            <li key={index}>{item}</li>
                        ))}
                    </ul>

                    <p>
                        <strong>Improvements:</strong>
                    </p>
                    <ul>
                        {result.improvements?.map((item, index) => (
                            <li key={index}>{item}</li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
}

export default MockInterview;
