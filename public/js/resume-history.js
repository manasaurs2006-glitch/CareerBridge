
async function logout() {
    await fetch("/api/auth/logout", {
        method: "POST"
    });

    location.href = "login.html";
}

async function loadResumeHistory() {
    const message = document.getElementById("historyMessage");
    const container = document.getElementById("historyContainer");

    try {
        const response = await fetch("/api/resume/history");

        if (response.status === 401) {
            location.href = "login.html";
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load history.");
        }

        container.replaceChildren();

        if (!data.history || data.history.length === 0) {
            message.textContent = "No resume analysis history found.";
            return;
        }

        message.textContent =
            `You have ${data.total} saved analysis record(s).`;

        data.history.forEach(record => {
            const card = document.createElement("div");
            card.className = "content-card";

            const title = document.createElement("h2");
            title.textContent = record.career;

            const percentage = document.createElement("h3");
            percentage.textContent =
                `Job Match: ${record.matchPercentage}%`;

            const date = document.createElement("p");
            date.textContent =
                `Analyzed on: ${new Date(record.analyzedAt).toLocaleString()}`;

            const matchedHeading = document.createElement("h3");
            matchedHeading.textContent = "Matched Skills";

            const matched = document.createElement("p");
            matched.textContent = record.matchedSkills?.length
                ? record.matchedSkills.join(", ")
                : "No matching skills";

            const missingHeading = document.createElement("h3");
            missingHeading.textContent = "Missing Skills";

            const missing = document.createElement("p");
            missing.textContent = record.missingSkills?.length
                ? record.missingSkills.join(", ")
                : "No missing skills";

            card.append(
                title,
                percentage,
                date,
                matchedHeading,
                matched,
                missingHeading,
                missing
            );

            container.appendChild(card);
        });

    } catch (error) {
        message.textContent = error.message;
    }
}

loadResumeHistory();
