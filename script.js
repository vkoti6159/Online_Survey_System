// Load surveys and responses from localStorage
let surveys = JSON.parse(localStorage.getItem("surveys")) || [];
let responses = JSON.parse(localStorage.getItem("responses")) || [];

// ---------------- ADMIN FUNCTIONS ----------------
function addQuestion() {
    const container = document.getElementById("questionsContainer");
    if (!container) return; // run only on admin.html
    const div = document.createElement("div");
    div.innerHTML = `<input type="text" placeholder="Enter question" class="questionInput">`;
    container.appendChild(div);
}

function saveSurvey() {
    const title = document.getElementById("surveyTitle").value;
    const questions = document.querySelectorAll(".questionInput");
    let qList = [];
    questions.forEach(q => qList.push(q.value));

    if (!title || qList.length === 0) {
        alert("Please enter survey title and questions!");
        return;
    }

    let survey = { title: title, questions: qList };
    surveys.push(survey);
    localStorage.setItem("surveys", JSON.stringify(surveys));

    alert("Survey Saved Successfully!");
}

// ---------------- USER FUNCTIONS ----------------
function loadSurvey() {
    const container = document.getElementById("surveyContainer");
    if (!container) return;  // run only on index.html

    if (surveys.length === 0) {
        container.innerHTML = "<p>No surveys available</p>";
        return;
    }

    let survey = surveys[surveys.length - 1]; // Load latest survey
    let html = `<h2>${survey.title}</h2>`;
    survey.questions.forEach((q, i) => {
        html += `
            <label>${q}</label><br>
            <input type="text" id="answer${i}" placeholder="Your answer"><br><br>
        `;
    });
    container.innerHTML = html;

    // Show existing results if responses exist
    if (responses.length > 0) {
        showResults();
    }
}

function submitSurvey() {
    let survey = surveys[surveys.length - 1];
    if (!survey) {
        alert("No survey available!");
        return;
    }

    let answers = [];
    survey.questions.forEach((q, i) => {
        let ans = document.getElementById("answer" + i).value;
        answers.push(ans || "No Answer");
    });

    responses.push({ surveyTitle: survey.title, answers: answers });
    localStorage.setItem("responses", JSON.stringify(responses));

    alert("Thank you! Your response has been submitted.");
    showResults();
}

function showResults() {
    let survey = surveys[surveys.length - 1];
    if (!survey) return;

    let container = document.getElementById("chartsContainer");
    if (!container) return;
    container.innerHTML = "";

    // Count answers per question
    survey.questions.forEach((q, i) => {
        let counts = {};
        responses.forEach(r => {
            let ans = r.answers[i];
            if (ans) {
                counts[ans] = (counts[ans] || 0) + 1;
            }
        });

        // Create chart container
        let chartDiv = document.createElement("div");
        chartDiv.innerHTML = `<h3>${q}</h3><canvas id="chart${i}" width="400" height="200"></canvas>`;
        container.appendChild(chartDiv);

        // Generate chart
        let ctx = document.getElementById(`chart${i}`).getContext("2d");
        new Chart(ctx, {
            type: "bar",  // change to "pie" if you want pie chart
            data: {
                labels: Object.keys(counts),
                datasets: [{
                    label: `Responses for: ${q}`,
                    data: Object.values(counts),
                    backgroundColor: [
                        "rgba(118, 192, 75, 0.6)",
                        "rgba(255,99,132,0.6)",
                        "rgba(255,206,86,0.6)",
                        "rgba(54,162,235,0.6)",
                        "rgba(63, 33, 129, 0.6)"
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    });
}


// Run survey load when page loads
window.onload = loadSurvey;
