async function logout(){await fetch("/api/auth/logout",{method:"POST"});location.href="login.html";}
async function loadOpportunities(){
 const me=await fetch("/api/auth/me").then(r=>r.json());if(!me.user)return location.href="login.html";
 let response=await fetch("/api/opportunities");let items=await response.json();
 if(!response.ok){document.getElementById("message").textContent=items.message;return;}
 if(!items.length){await fetch("/api/opportunities/seed",{method:"POST"});items=await fetch("/api/opportunities").then(r=>r.json());}
 document.getElementById("opportunityList").innerHTML=items.map(o=>`<article class="opportunity-card"><span class="tag">${o.type}</span><h2>${o.title}</h2><strong>${o.company}</strong><p>📍 ${o.location}</p><p>${o.description}</p>${o.applyUrl?`<a class="text-link" href="${o.applyUrl}" target="_blank" rel="noopener">Application link →</a>`:"<span class='message'>Sample listing – add a verified application link before applying.</span>"}</article>`).join("");
}
loadOpportunities();
