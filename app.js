// SECURE BACKEND INTEGRATION
const API_URL = "https://jampan-vault-backend.herokuapp.com/api";

document.addEventListener("DOMContentLoaded", () => {
    // SECURITY WALL CHECK: Kama hajaingia mlangoni mtoe nje!
    if (localStorage.getItem("jampan_authenticated") !== "true") {
        window.location.href = "login/login.html";
        return;
    }

    runRedMatrixRain();
    grabUserIP();
    setupInterfaceEvents();
    pullServerData();
});

// 1. CRIMSON RED MATRIX RAIN
function runRedMatrixRain() {
    const canvas = document.getElementById('c');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const chars = "01JAMPANVAULT73829015";
    const columns = Math.floor(canvas.width / 18);
    const dropPositions = Array(columns).fill(1);

    function sketch() {
        ctx.fillStyle = "rgba(3, 7, 18, 0.06)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#C50337"; ctx.font = "14px monospace";
        for (let i = 0; i < dropPositions.length; i++) {
            const letter = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(letter, i * 18, dropPositions[i] * 18);
            if (dropPositions[i] * 18 > canvas.height && Math.random() > 0.975) dropPositions[i] = 0;
            dropPositions[i]++;
        }
        requestAnimationFrame(sketch);
    }
    sketch();
}

// 2. SMOOTH PAGES SLIDING CONTROLLER
function navigationSlide(pageIndex) {
    document.querySelectorAll('.page').forEach((page, idx) => {
        page.classList.toggle('active', idx === pageIndex);
    });
    document.querySelectorAll('#menu .item').forEach(item => {
        const itemIndex = parseInt(item.getAttribute('data-page'));
        item.classList.toggle('active-nav', itemIndex === pageIndex);
    });
    menu.classList.remove('open');
    overlay.style.display = 'none';
}

// 3. EVENT LOGIC SETUP
let isDeleteModeOn = false;
let vaultFiles = [];

function setupInterfaceEvents() {
    menuBtn.addEventListener('click', () => { menu.classList.add('open'); overlay.style.display = 'block'; });
    overlay.addEventListener('click', () => { menu.classList.remove('open'); overlay.style.display = 'none'; });

    document.querySelectorAll('#menu .item').forEach(item => {
        item.addEventListener('click', () => navigationSlide(parseInt(item.getAttribute('data-page'))));
    });

    // Logout engine button click
    document.getElementById("logout-btn").addEventListener("click", () => {
        localStorage.removeItem("jampan_authenticated");
        window.location.href = "login/login.html";
    });

    const delBtn = document.getElementById("delete-toggle-btn");
    if (delBtn) {
        delBtn.addEventListener('click', () => {
            isDeleteModeOn = !isDeleteModeOn;
            delBtn.innerText = isDeleteModeOn ? "ON 🗑️" : "OFF";
            delBtn.style.background = isDeleteModeOn ? "#C50337" : "rgba(255,255,255,0.05)";
        });
    }

    setInterval(() => {
        if(document.getElementById("telemetry-cpu")) document.getElementById("telemetry-cpu").innerText = Math.floor(15 + Math.random() * 60);
        if(document.getElementById("telemetry-ram")) document.getElementById("telemetry-ram").innerText = Math.floor(35 + Math.random() * 45);
    }, 2000);

    setupUploadZoneLogic();
}

// 4. DATA SEVA SYNC
async function pullServerData() {
    try {
        const response = await fetch(`${API_URL}/dashboard`);
        const payload = await response.json();
        if (response.ok) {
            vaultFiles = payload.files || [];
            if(document.getElementById("total-bytes-txt")) document.getElementById("total-bytes-txt").innerText = `Umetumia: ${formatBytes(payload.stats.total_size || 0)}`;
            buildGrids();
        }
    } catch {
        // PLACEHOLDER IF OFFLINE
        vaultFiles = [
            { id: 1, filename: "WhatsApp_AntiBan_2026.apk", extension: ".apk", size: 68400000, download_count: 24 },
            { id: 2, filename: "Drake_Latest_Leaks.mp3", extension: ".mp3", size: 9100000, download_count: 145 }
        ];
        buildGrids();
    }
}

function buildGrids() {
    const allGrid = document.getElementById("grid-all-files");
    const apkGrid = document.getElementById("grid-apk-files");
    const mediaGrid = document.getElementById("grid-media-files");
    if (!allGrid) return;
    allGrid.innerHTML = ""; apkGrid.innerHTML = ""; mediaGrid.innerHTML = "";

    vaultFiles.forEach(file => {
        let bStyle = file.extension === ".apk" ? "badge-apk" : "badge-media";
        const cardHTML = `
            <div class="card">
                <span class="badge ${bStyle}">${file.extension.replace(".", "")}</span>
                <div style="margin: 10px 0; font-weight:bold;">${file.filename}</div>
                <button class="btn-main" style="width:auto; padding:5px 10px;" onclick="executeFileTrigger(${file.id})">Execute</button>
            </div>`;
        allGrid.innerHTML += cardHTML;
        if (file.extension === ".apk") apkGrid.innerHTML += cardHTML;
        else mediaGrid.innerHTML += cardHTML;
    });
}

function executeFileTrigger(id) {
    if (isDeleteModeOn) {
        if (confirm("Futa faili?")) { vaultFiles = vaultFiles.filter(f => f.id !== id); buildGrids(); }
    } else { window.open(`${API_URL}/files/download/${id}`, "_blank"); }
}

function setupUploadZoneLogic() {
    const zone = document.getElementById("upload-drop-zone");
    const input = document.getElementById("hidden-file-input");
    if(!zone) return;
    zone.addEventListener('click', () => input.click());
    input.addEventListener('change', () => alert("Umetupa mzigo!"));
}

function grabUserIP() {
    fetch("https://api.ipify.org?format=json").then(r => r.json()).then(o => document.getElementById("user-ip").innerText = `SECURE IP: ${o.ip}`).catch(() => {});
}

function formatBytes(b) { return (b / 1024 / 1024).toFixed(2) + " MB"; }
