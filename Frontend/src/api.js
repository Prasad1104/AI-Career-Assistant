
const API_URL = "http://127.0.0.1:8000/api";

async function request(endpoint, options = {}) {
    const response = await fetch(
        `${API_URL}${endpoint}`,
        options
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Something went wrong");
    }

    return data;
}

export function getProfile() {
    return request("/profile");
}

export function updateProfile(profile) {
    return request("/profile", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(profile)
    });
}

export function getMatches() {
    return request("/jobs/matches");
}

export function getQuestions(role) {
    return request(
        `/interview/questions?role=${encodeURIComponent(role)}`
    );
}

export function uploadResume(file) {
    const formData = new FormData();
    formData.append("file", file);

    return request("/resume/upload", {
        method: "POST",
        body: formData
    });
}
export async function getSkillGap(role) {
    const response = await fetch(
        `http://127.0.0.1:8000/api/skill-gap?role=${encodeURIComponent(role)}`
    );

    if (!response.ok) {
        throw new Error("Failed to analyze skill gap");
    }

    return await response.json();
}
// Get saved learning progress
export async function getProgress(role) {
    const response = await fetch(
        `http://127.0.0.1:8000/api/progress?role=${encodeURIComponent(role)}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch learning progress");
    }

    return await response.json();
}


// Save learning progress
export async function saveProgress(progress) {
    const response = await fetch(
        "http://127.0.0.1:8000/api/progress",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(progress)
        }
    );

    if (!response.ok) {
        throw new Error("Failed to save learning progress");
    }

    return await response.json();
}
export async function evaluateAnswer(data) {
    const response = await fetch(
        "http://127.0.0.1:8000/api/interview/evaluate",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        }
    );

    if (!response.ok) {
        throw new Error("Interview evaluation failed");
    }

    return await response.json();
}
export const getInterviewHistory = async () => {
    const response = await fetch(
        "http://127.0.0.1:8000/api/interview/history"
    );

    if (!response.ok) {
        throw new Error("Failed to fetch interview history");
    }

    return await response.json();
};