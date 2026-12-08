/* StudyMate AI - prototype logic
   All AI output is simulated using sample educational data. */

const SAMPLE_NOTES =
`Software Development Life Cycle (SDLC)
The SDLC is a structured process used to design, build, test and deliver software. Common phases are requirements, design, implementation, testing, deployment and maintenance.

Software Testing
Software testing is the process of evaluating a system to find defects before release. Unit testing checks individual components, integration testing checks how components work together, and system testing checks the complete application. User acceptance testing confirms the software meets business needs.

Agile and Waterfall
Waterfall follows sequential phases, while Agile delivers software in short iterations called sprints and welcomes changing requirements.`;

const QUIZ = [
    {
        topic: "Software Testing",
        q: "What is the main purpose of software testing?",
        options: ["Find defects", "Create databases", "Design the UI", "Install software"],
        answer: 0,
        why: "Testing evaluates a system to find defects before release."
    },
    {
        topic: "SDLC",
        q: "What does SDLC stand for?",
        options: [
            "System Design Life Cycle",
            "Software Development Life Cycle",
            "Software Delivery Life Cycle",
            "System Delivery Logic Control"
        ],
        answer: 1,
        why: "SDLC is the Software Development Life Cycle."
    },
    {
        topic: "Testing Levels",
        q: "Which testing level checks how components work together?",
        options: ["Unit testing", "Integration testing", "Acceptance testing", "Regression testing"],
        answer: 1,
        why: "Integration testing verifies the interaction between components."
    },
    {
        topic: "Agile",
        q: "In Agile, software is delivered in short iterations called:",
        options: ["Phases", "Releases", "Sprints", "Milestones"],
        answer: 2,
        why: "Agile teams work in sprints, usually 1 to 4 weeks long."
    },
    {
        topic: "Waterfall",
        q: "Which model follows strictly sequential phases?",
        options: ["Agile", "Waterfall", "Scrum", "Kanban"],
        answer: 1,
        why: "Waterfall completes each phase before the next one begins."
    }
];

const QA_BANK = [
    {
        keys: ["sdlc", "life cycle", "lifecycle"],
        answer: "The SDLC is a structured process for building software: requirements, design, implementation, testing, deployment and maintenance."
    },
    {
        keys: ["test", "testing"],
        answer: "Software testing evaluates a system to find defects before release. Main levels are unit, integration, system and acceptance testing."
    },
    {
        keys: ["agile", "sprint", "scrum"],
        answer: "Agile delivers software in short iterations called sprints and welcomes changing requirements, unlike the sequential Waterfall model."
    },
    {
        keys: ["waterfall"],
        answer: "Waterfall is a sequential model where each phase (requirements, design, build, test, deploy) finishes before the next starts."
    }
];

const STOPWORDS = new Set([
    "about", "after", "also", "other", "their", "there", "these", "those", "which",
    "while", "where", "would", "should", "could", "being", "before", "between",
    "called", "using", "used", "with", "that", "this", "from", "have", "into"
]);

/* ---------- Helpers ---------- */

function $(id) {
    return document.getElementById(id);
}

function getJSON(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (e) {
        return fallback;
    }
}

function simulateAI(targetId, render) {
    const box = $(targetId);
    box.innerHTML = '<p class="loading">AI is thinking...</p>';
    setTimeout(() => { box.innerHTML = render(); }, 800);
}

function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

/* ---------- Login / Logout ---------- */

function login() {
    const email = $("email").value.trim();

    localStorage.setItem("user", email || "student");

    window.location.href = "dashboard.html";
}

function logout() {
    localStorage.clear();

    window.location.href = "index.html";
}

/* ---------- Upload Notes ---------- */

function uploadNotes() {
    const file = $("file").files[0];

    if (!file) {
        alert("Please select a file.");
        return;
    }

    const message = $("uploadMessage");

    const finish = (text) => {
        localStorage.setItem("notes", text);
        localStorage.setItem("noteName", file.name);
        message.textContent = "✅ " + file.name + " uploaded successfully.";
        $("nextLink").style.display = "inline-block";
    };

    if (/\.(txt|md)$/i.test(file.name)) {
        const reader = new FileReader();
        reader.onload = () => finish(String(reader.result));
        reader.readAsText(file);
    } else {
        // PDF/DOCX are not parsed in the prototype; sample notes stand in for the content.
        finish(SAMPLE_NOTES);
    }
}

function useSampleNotes() {
    localStorage.setItem("notes", SAMPLE_NOTES);
    localStorage.setItem("noteName", "Sample - Software Testing & SDLC.txt");
    $("uploadMessage").textContent = "✅ Sample notes loaded.";
    $("nextLink").style.display = "inline-block";
}

/* ---------- AI Summary ---------- */

function topKeywords(text, count) {
    const freq = {};
    (text.toLowerCase().match(/[a-z]{5,}/g) || []).forEach((w) => {
        if (!STOPWORDS.has(w)) freq[w] = (freq[w] || 0) + 1;
    });
    return Object.keys(freq)
        .sort((a, b) => freq[b] - freq[a])
        .slice(0, count);
}

function generateSummary() {
    const text = $("notes").value;

    if (text.trim() === "") {
        alert("Please enter study notes.");
        return;
    }

    localStorage.setItem("notes", text);

    const chips = topKeywords(text, 6)
        .map((w) => `<span class="chip">${escapeHTML(w)}</span>`)
        .join("");

    simulateAI("summaryResult", () => `

    <h3>Generated Summary</h3>

    <ul>
    <li>Important concepts identified.</li>
    <li>Main learning objectives highlighted.</li>
    <li>Key definitions extracted.</li>
    <li>Recommended revision topics listed.</li>
    </ul>

    <p>
    This chapter focuses on understanding the key concepts and preparing
    students for assessment questions.
    </p>

    <h4>Key terms detected</h4>
    <div class="chips">${chips}</div>
    `);

    localStorage.setItem("summaryDone", "1");
}

function askQuestion() {
    const question = $("question").value.trim();

    if (question === "") {
        alert("Please type a question.");
        return;
    }

    const lower = question.toLowerCase();
    const match = QA_BANK.find((item) => item.keys.some((k) => lower.includes(k)));
    const answer = match
        ? match.answer
        : "Good question! In the full product the AI tutor would answer this using your uploaded notes. This prototype only knows sample topics: SDLC, testing, Agile and Waterfall.";

    simulateAI("answerResult", () => `
    <h3>AI Tutor</h3>
    <p><strong>Q:</strong> ${escapeHTML(question)}</p>
    <p><strong>A:</strong> ${answer}</p>
    `);
}

/* ---------- Quiz ---------- */

function generateQuiz() {
    simulateAI("quizResult", () => {
        const questions = QUIZ.map((item, i) => `
        <div class="question" id="q${i}">
            <p><strong>${i + 1}. ${item.q}</strong></p>
            ${item.options.map((opt, j) => `
            <label>
                <input type="radio" name="q${i}" value="${j}">
                ${String.fromCharCode(65 + j)}. ${opt}
            </label>`).join("")}
            <p class="explain" id="why${i}"></p>
        </div>`).join("");

        return `
        <h3>Generated Quiz</h3>
        ${questions}
        <button onclick="submitQuiz()">Submit Answers</button>
        <p id="quizScore" class="score"></p>`;
    });
}

function submitQuiz() {
    let score = 0;
    const weak = [];

    QUIZ.forEach((item, i) => {
        const chosen = document.querySelector(`input[name="q${i}"]:checked`);
        const labels = document.querySelectorAll(`#q${i} label`);
        const correct = chosen && Number(chosen.value) === item.answer;

        labels[item.answer].classList.add("correct");
        if (chosen && !correct) labels[Number(chosen.value)].classList.add("wrong");

        if (correct) score++;
        else weak.push(item.topic);

        $("why" + i).textContent = (correct ? "Correct. " : "Not quite. ") + item.why;
    });

    $("quizScore").textContent = `Your score: ${score} / ${QUIZ.length}`;

    localStorage.setItem("quizScore", score);
    localStorage.setItem("weakTopics", JSON.stringify(weak));
}

/* ---------- Study Planner ---------- */

function formatDate(date) {
    return date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" });
}

function generatePlan() {
    const date = $("examDate").value;
    const hours = $("hours").value;

    if (date === "" || hours === "") {
        alert("Please complete all fields.");
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exam = new Date(date + "T00:00:00");
    const daysLeft = Math.round((exam - today) / 86400000);

    if (daysLeft < 1) {
        alert("Please choose an exam date in the future.");
        return;
    }

    const weak = getJSON("weakTopics", []);
    const weakText = weak.length
        ? "Weak topic review: " + [...new Set(weak)].join(", ")
        : "Weak topic review";

    const tasks = [
        "Chapter 1 Revision",
        "Chapter 2 Revision",
        "Practice Quiz",
        weakText,
        "Mock Test",
        "Review mock test mistakes",
        "Final summary review and rest"
    ];

    const days = Math.min(daysLeft, tasks.length);
    const rows = [];

    for (let i = 0; i < days; i++) {
        const task = days === 1 ? tasks[tasks.length - 1] : tasks[Math.round(i * (tasks.length - 1) / (days - 1))];
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        rows.push(`<tr><td>${formatDate(d)}</td><td>${task}</td><td>${hours} h</td></tr>`);
    }

    simulateAI("planResult", () => `

    <h3>Personalised Study Plan</h3>

    <p>Exam date: <strong>${formatDate(exam)}</strong> (${daysLeft} day${daysLeft > 1 ? "s" : ""} left)</p>
    <p>Study Hours Per Day: <strong>${escapeHTML(hours)}</strong></p>

    <table>
        <tr><th>Date</th><th>Focus</th><th>Time</th></tr>
        ${rows.join("")}
    </table>

    ${daysLeft > days ? `<p class="explain">Showing the first ${days} days. The AI would repeat and adapt this pattern until exam day.</p>` : ""}
    `);

    localStorage.setItem("planDone", "1");
}

/* ---------- Dashboard ---------- */

function loadDashboard() {
    const user = localStorage.getItem("user");
    $("welcome").textContent = "Welcome, " + user + "!";

    const steps = [
        ["notes", "1. Upload Notes"],
        ["summaryDone", "2. AI Summary"],
        ["quizScore", "3. Quiz"],
        ["planDone", "4. Study Plan"]
    ];

    $("steps").innerHTML = steps
        .map(([key, label]) => `<span class="step ${localStorage.getItem(key) !== null ? "done" : ""}">${label}</span>`)
        .join("");

    const saved = localStorage.getItem("rating");
    if (saved) highlightRating(saved);
}

function highlightRating(value) {
    document.querySelectorAll(".rating button").forEach((b) => {
        b.classList.toggle("selected", b.dataset.value === String(value));
    });
}

function rate(value) {
    localStorage.setItem("rating", value);
    highlightRating(value);
}

function sendFeedback() {
    const text = $("feedback").value.trim();

    if (!localStorage.getItem("rating") && text === "") {
        alert("Please choose a rating or write a comment.");
        return;
    }

    const all = getJSON("feedbackLog", []);
    all.push({ rating: localStorage.getItem("rating"), comment: text });
    localStorage.setItem("feedbackLog", JSON.stringify(all));

    $("feedback").value = "";
    $("feedbackMessage").textContent = "✅ Thank you! Your feedback helps improve StudyMate AI.";
}

/* ---------- Page initialisation ---------- */

document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;

    if (page !== "login" && !localStorage.getItem("user")) {
        window.location.href = "index.html";
        return;
    }

    if (page === "dashboard") loadDashboard();

    if (page === "upload") {
        const name = localStorage.getItem("noteName");
        if (name) {
            $("uploadMessage").textContent = "📄 Current notes: " + name;
            $("nextLink").style.display = "inline-block";
        }
    }

    if (page === "summary") {
        $("notes").value = localStorage.getItem("notes") || "";
    }

    if (page === "planner") {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        $("examDate").min = tomorrow.toISOString().split("T")[0];
    }
});
