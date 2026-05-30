import { studentData, placementData, managementData } from "../db/RegistrationDatabase.js";


// login form
const studentLogin = document.getElementById("studentLogin");
const placementLogin = document.getElementById("placementLogin");
const managementLogin = document.getElementById("managementLogin");

const loginId = document.getElementById("loginId");


// show card according to selection of loginrole in login form
studentLogin.addEventListener("change",function () {
    if (studentLogin.checked) {
        loginId.placeholder = "Enrollment Id";
    }
});

placementLogin.addEventListener("change",function () {
    if (placementLogin.checked) {
        loginId.placeholder = "Name / email number";
    }
});

managementLogin.addEventListener("change",function () {
    if (managementLogin.checked) {
        loginId.placeholder = "Name / email number";
    }
});



// Show Signup Form
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const showSignupForm = document.getElementById("showSignupForm");

showSignupForm.addEventListener("click", function () {
    loginForm.style.display = "none";
    signupForm.style.display = "block";
});


// Show Login Form
const showLoginForm = document.getElementById("showLoginForm");

showLoginForm.addEventListener("click", function () {
    signupForm.style.display = "none";
    loginForm.style.display = "block";
});


// show card according to signup role & required true and fale 
const studentSignup = document.getElementById("studentSignup");
const placementSignup = document.getElementById("placementSignup");
const managementSignup = document.getElementById("managementSignup");

const studentDetails = document.querySelector(".student-details");
const placementDetails = document.querySelector(".placement-details");
const mangementDetails = document.querySelector(".Mangement-details");


let studentRequired = document.querySelectorAll(".student-required");
let placementRequired = document.querySelectorAll(".placement-required");
let managementRequired = document.querySelectorAll(".management-required");

studentSignup.addEventListener("change",function () {
    if (studentSignup.checked) {
        studentRequired.forEach(el => el.required = true);
        placementRequired.required=false;
        managementRequired.required=false;

        placementDetails.style.display = "none";
        mangementDetails.style.display = "none";
        studentDetails.style.display = "block";
    }
});

placementSignup.addEventListener("change",function () {
    if (placementSignup.checked) {
        placementRequired.forEach(el => el.required = true);
        studentRequired.required=false;
        managementRequired.required=false;

        studentDetails.style.display = "none";
        mangementDetails.style.display = "none";
        placementDetails.style.display = "block";
    }
});

managementSignup.addEventListener("change",function () {
    if (managementSignup.checked) {
        managementRequired.forEach(el => el.required = true);
        placementRequired.required=false;
        studentRequired.required=false;

        studentDetails.style.display = "none";
        placementDetails.style.display = "none";
        mangementDetails.style.display = "block";
    }
});


// show branch name according selction of course name in signup form
const courseName = document.getElementById("courseName");
const branchDiv = document.getElementById("branchDiv");
const branchName = document.getElementById("branchName");

const branches = {
    btech: ["Computer Science", "Mechanical", "Civil", "Electrical", "IT", "ECE", "AI & ML"],
    bca: ["General BCA", "Data Science", "Cyber Security", "Cloud Computing"],
    bsc: ["Physics", "Chemistry", "Maths", "Biology", "Computer Science"],
    bcom: ["General", "Accounting", "Finance", "Banking"],
    bpharm: ["Pharmaceutics","Pharmacology","Pharmaceutical Chemistry","Quality Assurance"],
    ba: ["English", "Economics", "Psychology", "History"],
    bds: ["Dental Sciences"],
    mbbs: ["General Medicine"]
};

courseName.addEventListener("change", function () {
    const selectedCourse = courseName.value;

    // Clear previous branches
    branchName.innerHTML = '<option value="">Select Branch</option>';

    if (branches[selectedCourse]) {
        // Show branch dropdown
        branchDiv.style.display = "block";

        branches[selectedCourse].forEach(branch => {
            const option = document.createElement("option");
            option.value = branch;
            option.textContent = branch;
            branchName.appendChild(option);
        });
    } else {
        // Hide branch dropdown if no course selected
        branchDiv.style.display = "none";
    }
});



// add value to localstorage
function saveStudent(id, name) {

    // 1. Get existing data OR make empty object
    let students = JSON.parse(localStorage.getItem("students")) || {};

    // 2. Add new object inside the main object
    students[id] = {
        name: name
    };

    // 3. Save back to localStorage
    localStorage.setItem("students", JSON.stringify(students));
}


// Sign Up Submit
signupForm.addEventListener("submit", function (e) {
    e.preventDefault();
    
    const signupRole = document.querySelector('input[name="signupRole"]:checked').value;
    let registrationSuccess;
    // let user = JSON.parse(localStorage.getItem("user")) || {};

    if (signupRole === "student") {

        // 1. Get existing data OR make empty object
        let students = JSON.parse(localStorage.getItem("students")) || {};

        let studentName = document.getElementById("studentName").value.trim().toLowerCase();
        let enrollmentId = document.getElementById("enrollmentNumber").value.trim();

        registrationSuccess = studentData.some(student => {
            // Check match
            if (student.name.trim().toLowerCase() === studentName && student.enrollmentNumber === enrollmentId) {
                
                let user = {
                    category: "student",
                    name: studentName,
                    enrollmentNumber: enrollmentId,
                    institute: document.getElementById("collegeName").value,
                    course: document.getElementById("courseName").value,
                    branch: document.getElementById("branchName").value,
                    password: document.getElementById("signupPassword").value.trim(),
                    status: "Active"
                };

                // 2. Add new object inside the main object
                students[enrollmentId] = user

                // 3. Save back to localStorage
                localStorage.setItem("students", JSON.stringify(students));

                // localStorage.setItem("user", JSON.stringify(user));
                alert("Registration Successful!");

                return true; // stops further checking
            }
            return false;
        });

        if (!registrationSuccess) {
            alert("Invalid student record. Please check name or enrollment number.");
        }
    }

    if (signupRole === "placement") {

        // 1. Get existing data OR make empty object
        let placement = JSON.parse(localStorage.getItem("placement")) || {};

        let staffName = document.getElementById("placementStaffName").value.trim().toLowerCase();
        let staffEmail = document.getElementById("placementStaffemail").value.trim();

        registrationSuccess = placementData.some(placement => {
            // Check match
            if (placement.staffName.trim().toLowerCase() === staffName && placement.staffEmail === staffEmail) {
                
                let user = {
                    category: "placement",
                    name: staffName,
                    email:staffEmail,
                    mobile: document.getElementById("placementStaffmob").value.trim(),
                    staffId: document.getElementById("placementStaffId").value.trim(),
                    password: document.getElementById("signupPassword").value.trim(),
                };

                // 2. Add new object inside the main object
                placement[staffName] = user

                // 3. Save back to localStorage
                localStorage.setItem("placement", JSON.stringify(placement));

                // localStorage.setItem("user", JSON.stringify(user));
                alert("Registration Successful!");

                return true; // stops further checking
            }
            return false;
        });

        if (!registrationSuccess) {
            alert("Invalid record. Please check placement");
        }
    }
    if (signupRole === "management") {

        // 1. Get existing data OR make empty object
        let management = JSON.parse(localStorage.getItem("management")) || {};

        let staffName = document.getElementById("managementStaffName").value.trim().toLowerCase();
        let staffEmail =  document.getElementById("managementStaffemail").value.trim();

        registrationSuccess = managementData.some(m => {
            // Check match
            if (m.staffName.trim().toLowerCase() === staffName && m.staffEmail === staffEmail) {
                
                let user = {
                    category: "management",
                    name: staffName,
                    email: staffEmail,
                    mobile: document.getElementById("managementStaffmob").value.trim(),
                    staffId: document.getElementById("managementStaffId").value.trim(),
                    password: document.getElementById("signupPassword").value.trim(),
                };

                // 2. Add new object inside the main object
                management[staffName] = user

                // 3. Save back to localStorage
                localStorage.setItem("management", JSON.stringify(management));

                // localStorage.setItem("user", JSON.stringify(user));
                alert("Registration Successful!");

                return true; // stops further checking
            }
            return false;
        });
        if (!registrationSuccess) {
            alert("Invalid record. Please check name management");
        }
    }

    // Switch to login form after signup
    signupForm.reset();
    signupForm.style.display = "none";
    loginForm.style.display = "block";

});


// Login Submit
loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    
    const loginRole = document.querySelector('input[name="loginRole"]:checked')?.value;
    const loginId = document.getElementById("loginId").value.trim();
    const password = document.getElementById("loginPassword").value.trim();
    let users ={};

    if(loginRole === "student"){

        const students = JSON.parse(localStorage.getItem("students")) || {};
        const user = students[loginId];

        if(user && user.password === password){
            localStorage.setItem("users", JSON.stringify(user));
            window.location.href = "stdDash.html";
        }
        else{
            alert("Invalid login credentials!");
        }

    }
    if(loginRole === "placement"){

        const placement = JSON.parse(localStorage.getItem("placement")) || {};
        const user = placement[loginId];

        if(user && user.password === password){
            localStorage.setItem("users", JSON.stringify(user));
            window.location.href = "plcDash.html";
        }
        else{
            alert("Invalid login credentials!");
        }

    }
    if(loginRole === "management"){

        const management = JSON.parse(localStorage.getItem("management")) || {};
        const user = management[loginId];

        if(user && user.password === password){
            localStorage.setItem("users", JSON.stringify(user));
            window.location.href = "mangDash.html";
        }
        else{
            alert("Invalid login credentials!");
        }
    }
});


// Open popup
document.getElementById("forgotPassword").addEventListener("click", () => {
  document.getElementById("forgotPopup").style.display = "block";
});

// Close popup
document.getElementById("closeRecover").addEventListener("click", () => {
  document.getElementById("forgotPopup").style.display = "none";
  document.getElementById("recoverInput").value = "";
  document.getElementById("recoverResult").innerText = "";
});

// Recover password
document.getElementById("recoverBtn").addEventListener("click", () => {
  let input = document.getElementById("recoverInput").value.trim();

  if (!input) {
    document.getElementById("recoverResult").innerText = "Please enter something.";
    return;
  }

  let result = findPassword(input);
  document.getElementById("recoverResult").innerText = result;
});

// Search password in ALL user storages
function findPassword(value) {
  
  let students = JSON.parse(localStorage.getItem("students")) || {};
  if (students[value]) return "Your password: " + students[value].password;

  let management = JSON.parse(localStorage.getItem("management")) || {};
  if (management[value]) return "Your password: " + management[value].password;

  let placement = JSON.parse(localStorage.getItem("placement")) || {};
  if (placement[value]) return "Your password: " + placement[value].password;

  return "User not found!";
}
