
async function loadDashboard() {

    try {
        // Get logged-in student
        const me = await fetch("/api/auth/me").then(r => r.json());

        if (!me.user) {
            location.href = "login.html";
            return;
        }

        document.getElementById("welcome").textContent =
            `Welcome, ${me.user.name}`;

        // Load skill progress
        const data = await fetch("/api/progress").then(r => r.json());

        document.getElementById("totalSkills").textContent = data.total;
        document.getElementById("completedSkills").textContent = data.completed;
        document.getElementById("percentage").textContent =
            `${data.percentage}%`;

        // Load resume analysis history
        const historyData = await fetch("/api/resume/history")
            .then(r => r.json());

        const total = historyData.total || 0;

        document.getElementById("totalResumes").textContent = total;

        if (total > 0 && historyData.history.length > 0) {

            const latest = historyData.history[0];

            document.getElementById("latestMatch").textContent =
                `${latest.matchPercentage}%`;

            document.getElementById("readinessSummary").textContent =
                `Your latest resume analysis for ${latest.career} has a ` +
                `${latest.matchPercentage}% job match. Keep learning the ` +
                `missing skills to improve your career readiness.`;

        } else {

            document.getElementById("latestMatch").textContent = "N/A";

            document.getElementById("readinessSummary").textContent =
                "You haven't analyzed a resume yet. Start your resume analysis to check your career readiness.";
        }

    } catch (error) {
        console.error("Dashboard error:", error);
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", async () => {

    await fetch("/api/auth/logout", {
        method: "POST"
    });

    location.href = "login.html";
});

loadDashboard();
