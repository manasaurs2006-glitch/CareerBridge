async function logout(){await fetch("/api/auth/logout",{method:"POST"});location.href="login.html";}
async function loadProgress(){
 const me=await fetch("/api/auth/me").then(r=>r.json());if(!me.user)return location.href="login.html";
 const data=await fetch("/api/progress").then(r=>r.json());
 document.getElementById("progressPercent").textContent=data.percentage+"%";
 document.getElementById("progressBar").style.width=data.percentage+"%";
 document.getElementById("skillList").innerHTML=data.items.map(item=>`<div class="skill-row"><label><input type="checkbox" ${item.completed?"checked":""} onchange="toggleSkill('${item._id}',this.checked)"><span>${item.skill}</span></label><button class="delete-btn" onclick="deleteSkill('${item._id}')">Delete</button></div>`).join("") || "<p>No skills added yet. Add your first skill above.</p>";
}
document.getElementById("skillForm").addEventListener("submit",async e=>{e.preventDefault();const skill=e.target.skill.value.trim();const r=await fetch("/api/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({skill})});const d=await r.json();if(!r.ok)document.getElementById("message").textContent=d.message;e.target.reset();loadProgress();});
async function toggleSkill(id,completed){await fetch("/api/progress/"+id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({completed})});loadProgress();}
async function deleteSkill(id){await fetch("/api/progress/"+id,{method:"DELETE"});loadProgress();}
loadProgress();
