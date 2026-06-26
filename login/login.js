document.addEventListener("DOMContentLoaded", () => {
    const loginBtn = document.getElementById("login-trigger-btn");
    const userInp = document.getElementById("username-field");
    const passInp = document.getElementById("password-field");

    // Ruhusu mtu abonyeze Enter badala ya kubonyeza kitufe
    [userInp, passInp].forEach(input => {
        if(input) {
            input.addEventListener("keypress", (e) => {
                if (e.key === "Enter") handleVaultLogin();
            });
        }
    });

    if (loginBtn) {
        loginBtn.addEventListener("click", handleVaultLogin);
    }
});

function handleVaultLogin() {
    const userEntered = document.getElementById("username-field").value.trim();
    const passEntered = document.getElementById("password-field").value.trim();

    // Kukagua kama vigezo vinalingana na vilivyo kwenye password.js
    if (userEntered === JAMPAN_CREDENTIALS.username && passEntered === JAMPAN_CREDENTIALS.password) {
        // Weka "Session Token" ili index.html ijue umeruhusiwa kuingia
        localStorage.setItem("jampan_authenticated", "true");
        
        // Toka kwenye folder la login na uende kwenye index.html ya dashboard kuu
        window.location.href = "../index.html";
    } else {
        alert("🚨 ACCESS DENIED: Username au Password sio sahihi!");
    }
}
