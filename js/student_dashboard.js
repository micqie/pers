const baseApi = sessionStorage.getItem("baseAPIUrl") || "http://localhost/pers/api/users.php";

window.addEventListener('DOMContentLoaded', function() {
    checkSession();
});

function checkSession() {
    axios.post(baseApi, { action: "check_session" })
        .then(res => {
            if (res.data.status === "success" && res.data.user.role_name === "student") {
                const user = res.data.user;
                document.getElementById("studentUsername").textContent = user.username;
                document.getElementById("studentEmail").textContent = user.email || "N/A";
                document.getElementById("welcomeMessage").textContent = `Welcome, ${user.username}!`;
            } else {
                window.location.href = "../../index.html";
            }
        })
        .catch(err => {
            console.error(err);
            window.location.href = "../../index.html";
        });
}

function logout() {
    axios.post(baseApi, { action: "logout" })
        .then(() => {
            window.location.href = "../../index.html";
        })
        .catch(err => {
            console.error(err);
            window.location.href = "../../index.html";
        });
}
