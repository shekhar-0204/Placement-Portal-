// Get management data from localStorage
let managementData = JSON.parse(localStorage.getItem("users"));
if(!managementData) window.location.href = "index.html";

function blockUser(userId) {
  alert("User " + userId + " has been blocked (demo only).");
}

function grantAccess(dept) {
  alert(dept + " Department has been granted access.");
}

function revokeAccess(dept) {
  alert(dept + " Department access revoked.");
}


//function for case in letter 
function toTitleCase(str) {
  return str
  .toLowerCase()
  .replace(/\b\w/g, char => char.toUpperCase());
}

if (managementData) {
  document.getElementById("head").innerText =
  `WELCOME ${managementData.name.trim().toUpperCase()}`;
}

// NAVBAR LINKS
const menuBtn = document.getElementById("mngMenuBtn");
const navLinks = document.getElementById("mngNavLinks");

const home = document.getElementById("home");
const manage = document.getElementById("manage");
const stats = document.getElementById("stats");
const control = document.getElementById("control");

// SECTIONS
const homeSection = document.getElementById("homeSection");
const manageUsersSection = document.getElementById("manageUsersSection");
const statsSection = document.getElementById("statsSection");
const accessSection = document.getElementById("accessSection");

// Hide all sections
function hideAll() {
  homeSection.style.display = "none";
  manageUsersSection.style.display = "none";
  statsSection.style.display = "none";
  accessSection.style.display = "none";
}

// Show a specific section
function show(section) {
  hideAll();
  section.style.display = "block";
}

// Default Page = HOME
show(homeSection);

//FOR STATS CHARTS
let charts = {}; // multiple charts support
let chartVisible = false;

function showChart(totalStudents, placed, pending, reject) {

  let unplaced = totalStudents - placed;

  const chartIds = ["statsChart", "statsChart2"];

  chartIds.forEach(id => {

    const canvas = document.getElementById(id);
    if(!canvas) return;

    const ctx = canvas.getContext("2d");

    if(charts[id]) charts[id].destroy();

    charts[id] = new Chart(ctx, {
      type: "pie",
      data: {
        labels: ["Placed","Pending","Rejected","Unplaced"],
        datasets: [{
          data: [placed, pending, reject, unplaced],
          backgroundColor:["#4CAF50","#FFC107","#F44336","#2196F3"]
        }]
      },
      options: {
        plugins:{
          legend:{ position:"bottom" }
        }
      }
    });

  });
}
//TOGGLE FOR SHOE OR HIDE BTN IN CHART
function toggleChart(){

  const canvases = ["statsChart","statsChart2"];

  chartVisible = !chartVisible;

  canvases.forEach(id=>{
    const c = document.getElementById(id);
    if(!c) return;

    c.style.display = chartVisible ? "block" : "none";
  });

  // create chart ONLY when turning ON
  if(chartVisible){

    let students = JSON.parse(localStorage.getItem("students")) || {};
    let applications = JSON.parse(localStorage.getItem("applications")) || [];

    let totalStudents = Object.keys(students).length;

    let placedSet = new Set();
    let pending=0, short=0, reject=0;

    applications.forEach(app=>{
      if(app.status==="Shortlisted"){ placedSet.add(app.student); short++; }
      else if(app.status==="Rejected"){ reject++; }
      else pending++;
    });

    let placed = placedSet.size;

    showChart(totalStudents, placed, pending, reject);
  }

  // button text change
  document.getElementById("homeChartBtn").innerText = chartVisible ? "Hide Chart" : "View Chart";
  document.getElementById("statsChartBtn").innerText = chartVisible ? "Hide Chart" : "View Chart";
}

//SHOW CHART
document.getElementById("homeChartBtn").addEventListener("click", toggleChart);
document.getElementById("statsChartBtn").addEventListener("click", toggleChart);


//STATISTICS
function loadStats() {

  let students = JSON.parse(localStorage.getItem("students")) || {};
  let jobs = JSON.parse(localStorage.getItem("jobs")) || {};
  let applications = JSON.parse(localStorage.getItem("applications")) || [];

  /* ========= COUNTS ========= */

  // total students
  let totalStudents = Object.keys(students).length;

  // total companies (jobs added from placement dashboard)
  let totalCompanies = Object.keys(jobs).length;

  // placed students (unique)
  let placedSet = new Set();

  let pending = 0;
  let short = 0;
  let reject = 0;

  applications.forEach(app => {

    if(app.status === "Shortlisted"){
      placedSet.add(app.student);
      short++;
    }
    else if(app.status === "Rejected"){
      reject++;
    }
    else{
      pending++;
    }

  });
  
  let today = new Date().setHours(0,0,0,0);
  let liveJobs = 0;

  for(let id in jobs){
    let deadline = new Date(jobs[id].deadline);
    if(deadline >= today){
      liveJobs++;
    }
  }

  let totalApps = applications.length;

  let placed = placedSet.size;

  let unplaced = totalStudents - placed;
  if(unplaced < 0) unplaced = 0;


  /* ========= HOME DASHBOARD ========= */
  document.getElementById("homeTotalStudents").innerText = totalStudents;
  document.getElementById("homePlaced").innerText = placed;
  document.getElementById("homeUnplaced").innerText = unplaced;
  document.getElementById("homeCompanies").innerText = totalCompanies;
  document.getElementById("homeLiveJobs").innerText = liveJobs;
  document.getElementById("homeTotalApps").innerText = totalApps;
  document.getElementById("homePending").innerText = pending;
  document.getElementById("homeShort").innerText = short;
  document.getElementById("homeReject").innerText = reject;

  /* ========= STATS SECTION ========= */
  document.getElementById("totalStudents").innerText = totalStudents;
  document.getElementById("placedStudents").innerText = placed;
  document.getElementById("unplacedStudents").innerText = unplaced;
  document.getElementById("totalCompanies").innerText = totalCompanies;
  document.getElementById("liveJobs").innerText = liveJobs;
  document.getElementById("totalApps").innerText = totalApps;
  document.getElementById("pendingCount").innerText = pending;
  document.getElementById("shortCount").innerText = short;
  document.getElementById("rejectCount").innerText = reject;
}
document.addEventListener("DOMContentLoaded", loadStats);

// Filter user and manage it
const branches = {

  // Engineering
  btech: [
    "Computer Science",
    "Mechanical",
    "Civil",
    "Electrical",
    "IT",
    "ECE",
    "AI & ML"
  ],

  // Computer
  bca: [
    "General BCA",
    "Data Science",
    "Cyber Security",
    "Cloud Computing"
  ],

  // Science
  bsc: [
    "Physics",
    "Chemistry",
    "Maths",
    "Biology",
    "Computer Science"
  ],

  // Commerce
  bcom: [
    "General",
    "Accounting",
    "Finance",
    "Banking"
  ],

  // Arts
  ba: [
    "English",
    "Economics",
    "Psychology",
    "History"
  ],

  // Pharmacy
  bpharm: [
    "Pharmaceutics",
    "Pharmacology",
    "Pharmaceutical Chemistry",
    "Quality Assurance"
  ],

  // B.ed
  bed: [
    "General B.Ed"
  ],

  // LLB
  ballb: [
    "Law"
  ],

  // Agriculture
  agriculture: [
    "Agriculture Science",
    "Horticulture",
    "Agri Business"
  ],

  // Hotel Manangement
  bhm: [
    "Hotel Management"
  ],

  // Dental
  bds: [
    "Dental Sciences"
  ],

  // Nursing
  nursing: [
    "General Nursing"
  ]
};

const courseFilter = document.getElementById("courseFilter");
const branchFilter = document.getElementById("branchFilter");

courseFilter.addEventListener("change", () => {

  const course = courseFilter.value;

  branchFilter.innerHTML = '<option value="">Select Branch</option>';

  if(branches[course]){
    branchFilter.style.display = "block";

    branches[course].forEach(b=>{
      let opt = document.createElement("option");
      opt.value = b;
      opt.textContent = b;
      branchFilter.appendChild(opt);
    });
  }
  else{
    branchFilter.style.display = "none";
  }
});



//MANAGE USERS
function loadUsers(){

  let students = JSON.parse(localStorage.getItem("students")) || {};

  const tbody = document.getElementById("usersTableBody");
  const search = document.getElementById("searchInput").value.trim().toLowerCase();

  const course = document.getElementById("courseFilter").value;
  const branch = document.getElementById("branchFilter").value;

  tbody.innerHTML = "";

  for(let id in students){

    let s = students[id];

    // ✅ search flexible (upper/lower both)
    let matchSearch =
      s.name.toLowerCase().includes(search) ||
      s.enrollmentNumber.toLowerCase().includes(search);

    let matchCourse = course ? s.course === course : true;
    let matchBranch = branch ? s.branch === branch : true;

    if(matchSearch && matchCourse && matchBranch){

      let status = s.status || "Active";
      let btnText = status === "Blocked" ? "Activate" : "Block";

      tbody.innerHTML += `
        <tr>
          <td>${s.name.toUpperCase()}</td>   <!-- ALWAYS CAPITAL -->
          <td>${s.enrollmentNumber}</td>
          <td>${s.course}</td>
          <td>${s.branch || "-"}</td>
          <td class="${status==='Blocked'?'reject':'short'}">${status}</td>
          <td>
            <button class="btn" onclick="toggleUser('${s.enrollmentNumber}')">
              ${btnText}
            </button>
          </td>
        </tr>
      `;
    }
  }
}
//SHOW result after click on search button oe enter button in keyboard
document.getElementById("filterBtn").addEventListener("click", loadUsers);
document.getElementById("searchInput").addEventListener("keydown", function(e){
  if(e.key === "Enter"){
    loadUsers();
  }
});

//TOGGLE USER FOR BLOCK UNBLOCK
function toggleUser(enroll){

  let students = JSON.parse(localStorage.getItem("students")) || {};
  let user = students[enroll];

  if(!user) return;

  user.status = user.status === "Blocked" ? "Active" : "Blocked";
  localStorage.setItem("students", JSON.stringify(students));

  loadUsers();
}

stats.addEventListener("click", () => {
  show(statsSection);
  loadStats();
});

// MENU NAV BAR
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
home.addEventListener("click", () => {
  show(homeSection);
  loadStats();
});
manage.addEventListener("click", () => {
  show(manageUsersSection);
  loadUsers();
});
control.addEventListener("click", () => show(accessSection));

//LOGOUT SECTION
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

// auto refresh when other dashboard changes data
window.addEventListener("storage", loadStats);




