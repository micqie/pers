// Base API URL (global)
const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

// Modal Management
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        const modals = document.querySelectorAll('.modal-overlay');
        modals.forEach(modal => {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    }
});

// Register Form Handler
const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = document.getElementById("reg_user").value;
        const email = document.getElementById("reg_email").value;
        const password = document.getElementById("reg_pass").value;
        const confirmPassword = document.getElementById("reg_confirm_pass").value;

        // Clear previous messages
        const regMsg = document.getElementById("reg_msg");
        regMsg.textContent = "";
        regMsg.className = "message";
        regMsg.style.display = "none";

        // Validate password match
        if (password !== confirmPassword) {
            regMsg.textContent = "Passwords do not match!";
            regMsg.className = "message error";
            regMsg.style.display = "block";
            return;
        }

        axios.post(baseApi, { action: "register", username, email, password })
            .then(res => {
                regMsg.textContent = res.data.message;
                regMsg.className = "message " + (res.data.status === "success" ? "success" : "error");
                regMsg.style.display = "block";
                if (res.data.status === "success") {
                    registerForm.reset();
                    setTimeout(() => {
                        closeModal('registerModal');
                        openModal('loginModal');
                    }, 2000);
                }
            })
            .catch(err => {
                console.error(err);
                regMsg.textContent = "Registration failed. Please try again.";
                regMsg.className = "message error";
                regMsg.style.display = "block";
            });
    });
}

// Login Form Handler
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("log_email").value;
        const password = document.getElementById("log_pass").value;

        // Clear previous messages
        const logMsg = document.getElementById("log_msg");
        logMsg.textContent = "";
        logMsg.className = "message";
        logMsg.style.display = "none";

        axios.post(baseApi, { action: "login", email, password })
            .then(res => {
                logMsg.textContent = res.data.message;
                logMsg.className = "message " + (res.data.status === "success" ? "success" : "error");
                logMsg.style.display = "block";

                if (res.data.status === "success" && res.data.user) {
                    const role = res.data.user.role_name.toLowerCase();
                    // Redirect based on role
                    setTimeout(() => {
                        if (role === "admin") {
                            window.location.href = "html/admin/dashboard.html";
                        } else if (role === "manager") {
                            window.location.href = "html/manager/dashboard.html";
                        } else if (role === "student") {
                            window.location.href = "html/student/dashboard.html";
                        }
                    }, 1000);
                }
            })
            .catch(err => {
                console.error(err);
                logMsg.textContent = "Login failed. Please try again.";
                logMsg.className = "message error";
                logMsg.style.display = "block";
            });
    });
}

// Switch between login and register modals
function switchToRegister() {
    closeModal('loginModal');
    openModal('registerModal');
}

function switchToLogin() {
    closeModal('registerModal');
    openModal('loginModal');
}
