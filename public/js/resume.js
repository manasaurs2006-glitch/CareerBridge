
async function logout() {
    await fetch("/api/auth/logout", {
        method: "POST"
    });

    location.href = "login.html";
}

// Check student login
async function checkLogin() {
    try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();

        if (!data.user) {
            location.href = "login.html";
        }
    } catch (error) {
        location.href = "login.html";
    }
}

// Load available careers
async function loadCareers() {
    try {
        const response = await fetch("/api/careers");

        if (response.status === 401) {
            location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Could not load careers.");
        }

        const careers = await response.json();
        const select = document.getElementById("careerTitle");

        select.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Select your career goal";
        select.appendChild(defaultOption);

        careers.forEach(career => {
            const option = document.createElement("option");

            option.value = career.title;
            option.textContent = career.title;

            select.appendChild(option);
        });

    } catch (error) {
        document.getElementById("message").textContent =
            "Could not load careers.";
    }
}

// Display skills safely
function displaySkills(elementId, skills, emptyMessage) {
    const container = document.getElementById(elementId);

    container.replaceChildren();

    if (!skills.length) {
        container.textContent = emptyMessage;
        return;
    }

    skills.forEach(skill => {
        const tag = document.createElement("span");

        tag.className = "tag";
        tag.textContent = skill;

        container.appendChild(tag);
    });
}

// Display learning recommendations
function displayRecommendations(skills) {

    const container = document.getElementById("recommendations");

    container.replaceChildren();

    const resources = {
        "Node.js": "https://nodejs.org/en/learn",
        "Express.js": "https://expressjs.com/en/starter/installing.html",
        "MongoDB": "https://learn.mongodb.com/",
        "HTML": "https://developer.mozilla.org/en-US/docs/Web/HTML",
        "CSS": "https://developer.mozilla.org/en-US/docs/Web/CSS",
        "JavaScript": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        "Python": "https://docs.python.org/3/tutorial/",
        "SQL": "https://www.w3schools.com/sql/",
        "React": "https://react.dev/learn"
    };

    if (!skills.length) {
        container.textContent = "You have all the required skills!";
        return;
    }

    skills.forEach(skill => {

        const item = document.createElement("div");
        item.className = "content-card";

        const heading = document.createElement("h3");
        heading.textContent = skill;

        const description = document.createElement("p");
        description.textContent =
            "Learn and improve your " + skill + " knowledge.";

        const link = document.createElement("a");

        link.href = resources[skill] ||
            "https://www.google.com/search?q=" +
            encodeURIComponent(skill + " learning tutorial");

        link.textContent = "Start Learning";
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        item.appendChild(heading);
        item.appendChild(description);
        item.appendChild(link);

        container.appendChild(item);
    });
}

// Analyze resume
document.getElementById("resumeForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const file = document.getElementById("resume").files[0];
        const careerTitle = document.getElementById("careerTitle").value;
        const message = document.getElementById("message");
        const button = document.getElementById("analyzeBtn");

        message.textContent = "";

        if (!file) {
            message.textContent = "Please select your resume.";
            return;
        }

        if (file.type !== "application/pdf" ||
            !file.name.toLowerCase().endsWith(".pdf")) {

            message.textContent = "Please upload a PDF file.";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            message.textContent = "Resume must be smaller than 5 MB.";
            return;
        }

        if (!careerTitle) {
            message.textContent = "Please select a career goal.";
            return;
        }

        const formData = new FormData();

        formData.append("resume", file);
        formData.append("careerTitle", careerTitle);

        button.disabled = true;
        button.textContent = "Analyzing...";
        message.textContent =
            "Please wait while we analyze your resume.";

        try {
            const response = await fetch("/api/resume/analyze", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Analysis failed.");
            }

            // Display results
            document.getElementById("resultSection").hidden = false;

            document.getElementById("matchPercentage").textContent =
                data.matchPercentage + "%";

            document.getElementById("matchLabel").textContent =
                data.matchPercentage + "%";

            document.getElementById("matchedCount").textContent =
                data.matchedSkills.length;

            document.getElementById("missingCount").textContent =
                data.missingSkills.length;

            document.getElementById("matchBar").style.width =
                data.matchPercentage + "%";

            // Display matched skills
            displaySkills(
                "matchedSkills",
                data.matchedSkills,
                "No matching skills found."
            );

            // Display missing skills
            displaySkills(
                "missingSkills",
                data.missingSkills,
                "Great! No missing skills."
            );

            // Display learning recommendations
            displayRecommendations(data.missingSkills);

            message.textContent = data.message;

            document.getElementById("resultSection")
                .scrollIntoView({ behavior: "smooth" });

        } catch (error) {

            message.textContent = error.message;

        } finally {

            button.disabled = false;
            button.textContent = "Analyze My Resume";

        }
    });

// Initialize page
checkLogin();
loadCareers();
