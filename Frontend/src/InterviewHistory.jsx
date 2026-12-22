import React, { useState, useEffect } from "react";
import { getInterviewHistory } from "./api";

function InterviewHistory() {
    const [history, setHistory] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            const data = await getInterviewHistory();
            setHistory(data);
        } catch (error) {
            setError("Failed to load interview history");
        }
    };

    return (
        <section>
            <h2>Interview History</h2>

            {error && <p>{error}</p>}

            {history.length === 0 && (
                <p>No interview history available.</p>
            )}

            {history.map((item) => (
                <div
                    key={item.id}
                    style={{
                        border: "1px solid #ccc",
                        padding: "16px",
                        marginBottom: "12px",
                        borderRadius: "10px"
                    }}
                >
                    <h3>{item.role}</h3>

                    <p><strong>Question:</strong> {item.question}</p>

                    <p><strong>Answer:</strong> {item.answer}</p>

                    <p><strong>Score:</strong> {item.score}/100</p>

                    <p><strong>Feedback:</strong> {item.feedback}</p>

                    <p><strong>Suggestion:</strong> {item.suggestion}</p>

                    <p>
                        <strong>Date:</strong>{" "}
                        {new Date(item.created_at).toLocaleString()}
                    </p>
                </div>
            ))}
        </section>
    );
}

export default InterviewHistory;