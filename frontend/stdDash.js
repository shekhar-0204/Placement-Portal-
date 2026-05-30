// Get student data from localStorage
let studentData = JSON.parse(localStorage.getItem("users"));
if(!studentData) window.location.href = "index.html";

//function for case in letter 
function toTitleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
}

if (studentData) {
  document.getElementById("head").innerText =
  `WELCOME ${studentData.name.trim().toUpperCase()}`;

  // HOME PAGE DATA
  document.getElementById("hName").innerHTML = `<strong>Name:</strong> ${toTitleCase(studentData.name)}`;
  document.getElementById("hEnroll").innerHTML = `<strong>Enrollment No:</strong> ${studentData.enrollmentNumber}`;
  document.getElementById("hClass").innerHTML = `<strong>Class:</strong> ${toTitleCase(studentData.course)}`;
  document.getElementById("hBranch").innerHTML = `<strong>Branch:</strong> ${studentData.branch}`;

  // PROFILE PAGE DATA
  document.getElementById("name").innerHTML = `<strong>Name:</strong> ${toTitleCase(studentData.name)}`;
  document.getElementById("enroll").innerHTML = `<strong>Enrollment No:</strong> ${studentData.enrollmentNumber}`;
  document.getElementById("class").innerHTML = `<strong>Class:</strong> ${toTitleCase(studentData.course)}`;
  document.getElementById("branch").innerHTML = `<strong>Branch:</strong> ${studentData.branch}`;
  
}

// NAVBAR LINKS
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

const home = document.getElementById("home");
const profile = document.getElementById("profile");
const job = document.getElementById("job");
const application = document.getElementById("application");
const offer = document.getElementById("offer");
const policy = document.getElementById("policy");

// SECTIONS
const homeSection = document.getElementById("homeSection");
const profileSection = document.getElementById("profileSection");
const jobsSection = document.getElementById("jobsSection");
const applicationsSection = document.getElementById("applicationsSection");
const offerSection = document.getElementById("offerSection");
const policySection = document.getElementById("policySection");

// Hide all sections
function hideAll() {
  homeSection.style.display = "none";
  profileSection.style.display = "none";
  jobsSection.style.display = "none";
  applicationsSection.style.display = "none";
  offerSection.style.display = "none";
  policySection.style.display = "none";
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
profile.addEventListener("click", () => show(profileSection));
job.addEventListener("click", () => show(jobsSection));
application.addEventListener("click", () => show(applicationsSection));
policy.addEventListener("click", () => show(policySection));
offer.addEventListener("click", () => show(offerSection));

// Default Page = HOME
show(homeSection);


//LOAD JOB
function loadJobs() {

  let jobs = JSON.parse(localStorage.getItem("jobs")) || {};
  let applications = JSON.parse(localStorage.getItem("applications")) || [];

  const container1 = document.getElementById("homeJobsContainer");
  const container2 = document.getElementById("jobsContainer");

  container1.innerHTML = "";
  container2.innerHTML = "";

  if(Object.keys(jobs).length === 0){
    container1.innerHTML = "<p>No jobs available</p>";
    container2.innerHTML = "<p>No jobs available</p>";
    return;
  }

  for(let id in jobs){

    let job = jobs[id];

    let today = new Date().setHours(0,0,0,0);
    let deadline = new Date(job.deadline).setHours(0,0,0,0);

    if(deadline < today){
      continue;   // skip expired job (DON'T SHOW)
    }

    let applied = applications.some(app =>
      app.student === studentData.enrollmentNumber &&
      app.company === job.company
    );

    let btn = applied
      ? `<button class="btn" disabled>Applied ✓</button>`
      : `<button class="btn" onclick="applyJob('${job.company}')">Apply</button>`;

    // deadline left days
    let daysLeft = Math.ceil(
      (new Date(job.deadline) - new Date()) / (1000*60*60*24)
    );

    let card = `
      <div class="card">
        <h3>${toTitleCase(job.company)}</h3>
        <p><strong>Role:</strong> ${toTitleCase(job.role)}</p>
        <p><strong>Eligibility:</strong> ${job.eligibility} GPA</p>
        <p><strong>Package:</strong> ${job.package || "N/A"}</p>
        <p><strong>Deadline:</strong> ${job.deadline} (${daysLeft} days left)</p>
        ${btn}
      </div>
    `;

    container1.innerHTML += card;
    container2.innerHTML += card;
  }
}

//APLY JOB
function applyJob(company){

  let students = JSON.parse(localStorage.getItem("students")) || {};
  let me = students[studentData.enrollmentNumber];

  if(me?.status === "Blocked"){
    alert("❌ You are blocked by management. Cannot apply.");
    return;
  }

  let apps = JSON.parse(localStorage.getItem("applications")) || [];

  apps.push({
    student: studentData.enrollmentNumber,
    company: company,
    status: "Pending"
  });

  localStorage.setItem("applications", JSON.stringify(apps));

  loadJobs();
  loadApplications();
}


// LOAD APPLICATION
function loadApplications() {

  let apps = JSON.parse(localStorage.getItem("applications")) || [];
  const tbody = document.getElementById("applicationsTableBody");

  tbody.innerHTML = "";

  let myApps = apps.filter(app =>
    app.student === studentData.enrollmentNumber
  );

  if(myApps.length === 0){
    tbody.innerHTML = `<tr><td colspan="3">No Applications</td></tr>`;
    return;
  }

  myApps.forEach(app => {

    // role find from jobs
    let jobs = JSON.parse(localStorage.getItem("jobs")) || {};
    let role = "";

    for(let id in jobs){
      if(jobs[id].company === app.company){
        role = jobs[id].role;
        break;
      }
    }

    tbody.innerHTML += `
      <tr>
        <td>${toTitleCase(app.company)}</td>
        <td>${toTitleCase(role)}</td>
        <td class="${
          app.status === 'Shortlisted' ? 'short' :
          app.status === 'Rejected' ? 'reject' : 'pending'
        }">
          ${app.status}
        </td>
      </tr>
    `;
  });
}



document.addEventListener("DOMContentLoaded", () => {

  loadOffer();
  loadJobs();
  loadApplications();

  const resumeInput = document.getElementById("homeResume");
  const resumeDisplay = document.getElementById("resumeDisplay");
  const profileResumeInput = document.getElementById("profileResume");
  const profileResumeDisplay = document.getElementById("profileResumeDisplay");


  function handleUpload(file){

    const reader = new FileReader();

    reader.onload = function () {

      const resumeData = {
        name: file.name,
        data: reader.result
      };

      localStorage.setItem(
        "resume_" + studentData.enrollmentNumber,
        JSON.stringify(resumeData)
      );

      showResume();
    };

    reader.readAsDataURL(file);
  }

  resumeInput?.addEventListener("change", e => {
    if(e.target.files[0]) handleUpload(e.target.files[0]);
  });

  profileResumeInput?.addEventListener("change", e => {
    if(e.target.files[0]) handleUpload(e.target.files[0]);
  });


  function showResume() {

    const saved = localStorage.getItem(
      "resume_" + studentData.enrollmentNumber
    );

    if (!saved) {
      if(resumeDisplay) resumeDisplay.innerHTML = " No file uploaded";
      if(profileResumeDisplay) profileResumeDisplay.innerHTML = " No file uploaded";
      return;
    }

    const resume = JSON.parse(saved);

    const html = `
      📄 ${resume.name}
      <a href="${resume.data}" download="${resume.name}">
        <button class="btn">Download</button>
      </a>
    `;

    if(resumeDisplay) resumeDisplay.innerHTML = html;
    if(profileResumeDisplay) profileResumeDisplay.innerHTML = html;
  }

  showResume(); // load on refresh
});

function loadOffer(){

  let offers = JSON.parse(localStorage.getItem("offers")) || {};
  const container = document.getElementById("offerContainer");

  container.innerHTML = "";

  let myOffers = offers[studentData.enrollmentNumber.trim().toUpperCase()];

  if(!myOffers || myOffers.length === 0){
    container.innerHTML = "<p>No offer letters yet</p>";
    return;
  }

  myOffers.forEach(file => {

    container.innerHTML += `
      <div class="card">
        📄 ${file.name}
        <a href="${file.data}" download="${file.name}">
          <button class="btn">Download</button>
        </a>
      </div>
    `;

  });
}


//LOGOUT BUTTON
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

window.addEventListener("storage", function() {
  loadApplications();
  loadJobs();
  loadOffer();
});


