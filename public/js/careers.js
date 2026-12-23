async function logout(){await fetch("/api/auth/logout",{method:"POST"});location.href="login.html";}
async function loadCareers(){
  const me=await fetch("/api/auth/me").then(r=>r.json()); if(!me.user)return location.href="login.html";
  let response=await fetch("/api/careers"); let careers=await response.json();
  if(!response.ok) {document.getElementById("message").textContent=careers.message;return;}
  if(!careers.length){await fetch("/api/careers/seed",{method:"POST"});careers=await fetch("/api/careers").then(r=>r.json());}
  document.getElementById("careerList").innerHTML=careers.map(c=>`<article class="career-card"><span class="eyebrow">${c.category}</span><h2>${c.title}</h2><p>${c.description}</p><h4>Key skills</h4><div>${c.skills.map(s=>`<span class="tag">${s}</span>`).join("")}</div><p><button class="button" onclick='addCareerSkills(${JSON.stringify(c.skills)})'>Add skills to my tracker</button></p></article>`).join("");
}
async function addCareerSkills(skills){for(const skill of skills){await fetch("/api/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({skill})});}alert("Career skills added to your progress tracker.");}
loadCareers();
