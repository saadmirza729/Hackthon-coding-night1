// ===================================
// File: login.js
// Purpose: Handles login validation and redirects to index.html on success.
// ===================================

function showAlert(title, text, type) {
    Swal.fire({
        icon: type,
        title: title,
        text: text,
    });
}

// Local Storage se saved user data nikalta hai
function getSavedUserData() {
    var userJson = localStorage.getItem('facebookUserData');
    if (userJson) {
        return JSON.parse(userJson);
    }
    return null; // Agar koi data nahi mila
}

// Main login function
function handleLogin(event) {
    event.preventDefault();

    var emailInput = document.getElementById('email_mobile_login');
    var passwordInput = document.getElementById('password_login');

    var enteredEmail = emailInput.value.trim();
    var enteredPassword = passwordInput.value;

    // 1. Fields Empty Check
    if (enteredEmail === "" || enteredPassword === "") {
        showAlert("Required Fields", "Email/Mobile aur Password bharna laazmi hai.", "error");
        return false;
    }

    var savedUser = getSavedUserData();

    // 2. Registration Check
    if (!savedUser) {
        showAlert("Error", "Koi registered user data nahi mila. Pehle Signup karein.", "error");
        return false;
    }

    // 3. Credential Validation
    var isEmailMatch = (enteredEmail === savedUser.emailOrMobile);
    var isPasswordMatch = (enteredPassword === savedUser.password);

    if (isEmailMatch && isPasswordMatch) {
        // Login Successful! Redirect to dashboard (index.html)
        Swal.fire({
            icon: "success",
            title: "Login Successful!",
            text: "Aapka swagat hai! Dashboard par redirect kiya ja raha hai.",
            timer: 2000,
            showConfirmButton: false
        }).then(() => {
            window.location.href = "index.html"; // Redirect to Main Feed (Dashboard)
        });
        return true;
    } else {
        // Invalid Credentials
        showAlert("Login Failed", "Galat Email/Mobile ya Password. Dobara koshish karein.", "error");
        return false;
    }
}

// Attach the function to the login form submit event
document.addEventListener('DOMContentLoaded', () => {
    var loginForm = document.getElementById('loginForm');
    if(loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});