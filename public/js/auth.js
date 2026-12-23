async function submitForm(form, endpoint) {
  const message = document.getElementById("message");
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch(`/api/auth/${endpoint}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Something went wrong.");
    window.location.href = "dashboard.html";
  } catch (error) { message.textContent = error.message; }
}
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
if (registerForm) registerForm.addEventListener("submit", e => { e.preventDefault(); submitForm(registerForm, "register"); });
if (loginForm) loginForm.addEventListener("submit", e => { e.preventDefault(); submitForm(loginForm, "login"); });
