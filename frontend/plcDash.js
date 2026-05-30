//data from db
let placementData = JSON.parse(localStorage.getItem("users"));
if(!placementData) window.location.href = "index.html";


if(placementData) {
  document.getElementById("head").innerText = 
  `WELCOME ${placementData.name.trim().toUpperCase()}`;
}

//function for case in letter 
function toTitleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
}

//nab bar responsive
const menuBtn = document.getElementById("plcMenuBtn");
const navLinks = document.getElementById("plcNavLinks");

const home = document.getElementById("home");
const addJob = document.getElementById("addJob");
const applications = document.getElementById("applications");
const offers = document.getElementById("offers");
const stats = document.getElementById("stats");

// SECTIONS
const homeSection = document.getElementById("homeSection");
const addJobSection = document.getElementById("addJobSection");
const applicationsSection = document.getElementById("applicationsSection");
const uploadOfferSection = document.getElementById("uploadOfferSection");
const statsSection = document.getElementById("statsSection");

// Hide all sections
function hideAll() {
  homeSection.style.display = "none";
  addJobSection.style.display = "none";
  applicationsSection.style.display = "none";
  uploadOfferSection.style.display = "none";
  statsSection.style.display = "none";
}

// Show a specific section
function show(section) {
  hideAll();
  section.style.display = "block";
}

// Responsive menu
menuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("show");
});
// close navbar when clicking outside
document.addEventListener("click", function(e){

  // agar click nav ya menu button pe nahi hai
  if(!navLinks.contains(e.target) && !menuBtn.contains(e.target)){
    navLinks.classList.remove("show");
  }

});


// Navbar click events
home.addEventListener("click", () => show(homeSection));
addJob.addEventListener("click", () => show(addJobSection));
applications.addEventListener("click", () => show(applicationsSection));
offers.addEventListener("click", () => show(uploadOfferSection));
stats.addEventListener("click", () => {
  show(statsSection);
  loadStats();
});

// Default Page = HOME
show(homeSection);


//ADD JOB AND SHOW IN STUDENT PORTAL
function saveJob(companyId, roleId, eligibilityId, deadlineId, packageId){
  let jobs = JSON.parse(localStorage.getItem("jobs")) || {};

  const deadlineValue = document.getElementById(deadlineId).value;
  // today date
  const today = new Date().setHours(0,0,0,0);
  const selected = new Date(deadlineValue).setHours(0,0,0,0);

  // block past date
  if(selected < today){
    alert("❌ Deadline cannot be in past date");
    return;
  }

  let id = Date.now();
  jobs[id] = {
    company: document.getElementById(companyId).value,
    role: document.getElementById(roleId).value,
    eligibility: document.getElementById(eligibilityId).value,
    deadline: deadlineValue,
    package: document.getElementById(packageId).value
  };
  localStorage.setItem("jobs", JSON.stringify(jobs));

  alert("✅ Job added successfully");
}


/* ===== FORM 1 (HOME) ===== */
document.getElementById("homeJobForm").addEventListener("submit", function(e){
  e.preventDefault();

  saveJob("homeCompany","homeRole","homeEligibility","homeDeadline","homePackage");

  alert("Job added!");
  this.reset();
});

/* ===== FORM 2 (ADD JOB SECTION) ===== */
document.getElementById("jobForm").addEventListener("submit", function(e){
  e.preventDefault();

  saveJob("jobCompany","jobRole","jobEligibility","jobDeadline","jobPackage");

  alert("Job added!");
  this.reset();
});

//UPDATE STUDENT APPLICATION
function updateStatus(enrollment, company, newStatus) {

  let apps = JSON.parse(localStorage.getItem("applications")) || [];

  apps.forEach(app => {
    if(app.student === enrollment && app.company === company){
      app.status = newStatus;
    }
  });

  localStorage.setItem("applications", JSON.stringify(apps));

  loadApplications();
}

//DELETE STUDENT APPLICATION
function deleteApp(enrollment, company){

  let apps = JSON.parse(localStorage.getItem("applications")) || [];

  apps = apps.filter(app =>
    !(app.student === enrollment && app.company === company)
  );

  localStorage.setItem("applications", JSON.stringify(apps));

  loadApplications();
}

// application load
function loadApplications() {

  let apps = JSON.parse(localStorage.getItem("applications")) || [];
  const tbody = document.getElementById("applicationsTableBody");

  tbody.innerHTML = "";

  if(apps.length === 0){
    tbody.innerHTML = `<tr><td colspan="4">No Applications</td></tr>`;
    return;
  }

  apps.forEach(app => {

    let btn = `
      <button class="btn" onclick="updateStatus('${app.student}','${app.company}','Shortlisted')">✓</button>
      <button class="btn" onclick="updateStatus('${app.student}','${app.company}','Rejected')">✗</button>
      <button class="btn" onclick="updateStatus('${app.student}','${app.company}','Pending')">↺</button>
      <button class="btn" onclick="deleteApp('${app.student}','${app.company}')">Delete</button>
      `;

    tbody.innerHTML += `
      <tr>
        <td>${app.student}</td>
        <td>${toTitleCase(app.company)}</td>
        <td class="${
            app.status === 'Shortlisted' ? 'short' :
            app.status === 'Rejected' ? 'reject' : 'pending'
          }">
          ${app.status}
        </td>

        <td>${btn}</td>
      </tr>
    `;
  });
}

function loadStats(){

  let jobs = JSON.parse(localStorage.getItem("jobs")) || {};
  let apps = JSON.parse(localStorage.getItem("applications")) || [];

  // counts
  let totalJobs = Object.keys(jobs).length;
  let totalApps = apps.length;

  let pending = 0;
  let short = 0;
  let reject = 0;

  apps.forEach(app=>{
    if(app.status === "Pending") pending++;
    else if(app.status === "Shortlisted") short++;
    else if(app.status === "Rejected") reject++;
  });

  // show in UI
  document.getElementById("totalJobs").innerText = totalJobs;
  document.getElementById("totalApps").innerText = totalApps;
  document.getElementById("pendingCount").innerText = pending;
  document.getElementById("shortCount").innerText = short;
  document.getElementById("rejectCount").innerText = reject;
}

// ===== OFFER LETTER UPLOAD =====
function saveOffer(enrollId, fileId, form){

  const enroll = document.getElementById(enrollId).value.trim().toUpperCase();
  const file = document.getElementById(fileId).files[0];

  if(!enroll || !file){
    alert("Both fields required!");
    return;
  }

  let offers = JSON.parse(localStorage.getItem("offers")) || {};

  const reader = new FileReader();

  reader.onload = function(){

    if(!offers[enroll]){
      offers[enroll] = [];
    }

    offers[enroll].push({
      name: file.name,
      data: reader.result
    });

    localStorage.setItem("offers", JSON.stringify(offers));

    alert("✅ Offer uploaded successfully");

    //  RESET HERE (IMPORTANT)
    form.reset();
  };

  reader.readAsDataURL(file);
}

// HOME form
document.getElementById("homeOfferForm").addEventListener("submit", function(e){
  e.preventDefault();
  saveOffer("homeOfferEnroll", "homeOfferFile", this);
});

// OFFER section form
document.getElementById("offerForm").addEventListener("submit", function(e){
  e.preventDefault();
  saveOffer("offerEnroll", "offerFile", this);
});


const logout = document.getElementById("logout");
logout.addEventListener("click", function () {
  const confirmLogout = confirm("Are you sure you want to logout?");
  
  if (confirmLogout) {
    // Remove logged-in student data
    localStorage.removeItem("users");

    // Redirect to login page
    window.location.href = "index.html";  // change file name if needed
  }
});

document.addEventListener("DOMContentLoaded", () => {

  const today = new Date().toISOString().split("T")[0];
  document.getElementById("homeDeadline").min = today;
  document.getElementById("jobDeadline").min = today;

  loadApplications();
  loadStats();
});

