// 👑 JAMPAN VAULT CORE LOGIC - SECURE BACKEND INTEGRATION
const API_URL = "https://jvault-f07cdd59dc0c.herokuapp.com/api";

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
    document.querySelectorAll('#menu .menu-item').forEach(item => {
        const itemIndex = parseInt(item.getAttribute('data-page'));
        item.classList.toggle('active-nav', itemIndex === pageIndex);
    });
    const menu = document.getElementById('menu');
    const overlay = document.getElementById('overlay');
    if(menu) menu.classList.remove('open');
    if(overlay) overlay.style.display = 'none';
}

// 3. EVENT LOGIC SETUP
let isDeleteModeOn = false;
let vaultFiles = [];

function setupInterfaceEvents() {
    const menuBtn = document.getElementById('menuBtn');
    const menu = document.getElementById('menu');
    const overlay = document.getElementById('overlay');

    if(menuBtn && menu && overlay) {
        menuBtn.addEventListener('click', () => { menu.classList.add('open'); overlay.style.display = 'block'; });
        overlay.addEventListener('click', () => { menu.classList.remove('open'); overlay.style.display = 'none'; });
    }

    document.querySelectorAll('#menu .menu-item').forEach(item => {
        item.addEventListener('click', () => navigationSlide(parseInt(item.getAttribute('data-page'))));
    });

    // Logout engine button click
    const logoutBtn = document.getElementById("logout-btn");
    if(logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("jampan_authenticated");
            window.location.href = "login/login.html";
        });
    }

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

// 4. DATA SEVA SYNC (PULL FROM HEROKU LIVE LIVE)
async function pullServerData() {
    try {
        const response = await fetch(`${API_URL}/dashboard`);
        const payload = await response.json();
        if (response.ok) {
            vaultFiles = payload.files || [];
            if(document.getElementById("total-bytes-txt")) {
                document.getElementById("total-bytes-txt").innerText = `Umetumia: ${formatBytes(payload.stats.total_size || 0)}`;
            }
            buildGrids();
        }
    } catch {
        // BACKUP SIMULATION POOL IF BACKEND DROPS
        vaultFiles = [
            { id: 1, filename: "WhatsApp_Automation_V3.apk", extension: ".apk", size: 68400000, download_count: 24 },
            { id: 2, filename: "Jampan_Vault_Logo.png", extension: ".png", size: 1200000, download_count: 85 },
            { id: 3, filename: "Audio_Track_Premium.mp3", extension: ".mp3", size: 9100000, download_count: 145 },
            { id: 4, filename: "Source_Code_Backup.zip", extension: ".zip", size: 452000000, download_count: 3 }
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
        let bStyle = "badge-zip";
        if (file.extension === ".apk") bStyle = "badge-apk";
        else if (file.extension === ".mp3" || file.extension === ".png" || file.extension === ".mp4") bStyle = "badge-media";

        const cardHTML = `
            <div class="card">
                <div class="file-top">
                    <span class="badge ${bStyle}">${file.extension.replace(".", "")}</span>
                    <span style="font-size: 0.75rem; color: #64748b;">📥 ${file.download_count} hits</span>
                </div>
                <div class="file-name" title="${file.filename}">${file.filename}</div>
                <div class="file-info">${formatBytes(file.size)}</div>
                <div class="file-actions">
                    <button class="btn-main" style="padding: 6px 14px; font-size: 0.75rem;" onclick="executeFileTrigger(${file.id})">Execute Cluster</button>
                </div>
            </div>`;
            
        allGrid.innerHTML += cardHTML;
        if (file.extension === ".apk") apkGrid.innerHTML += cardHTML;
        else if (file.extension === ".mp3" || file.extension === ".png" || file.extension === ".mp4") mediaGrid.innerHTML += cardHTML;
    });
}

// 5. FILE ACTION EXECUTOR
async function executeFileTrigger(id) {
    if (isDeleteModeOn) {
        if (confirm("🚨 Je, una uhakika unataka kufuta kabisa faili hili kwenye seva?")) {
            try {
                const response = await fetch(`${API_URL}/files/delete/${id}`, { method: 'DELETE' });
                if(response.ok) {
                    vaultFiles = vaultFiles.filter(f => f.id !== id);
                    buildGrids();
                } else {
                    alert("Imefeli kufuta kwenye seva.");
                }
            } catch {
                // Kama ipo offline ifute juu kwa juu tu
                vaultFiles = vaultFiles.filter(f => f.id !== id);
                buildGrids();
            }
        }
    } else { 
        window.open(`${API_URL}/files/download/${id}`, "_blank"); 
    }
}

// 6. UPLOAD SYSTEM ACTION
function setupUploadZoneLogic() {
    const zone = document.getElementById("upload-drop-zone");
    const input = document.getElementById("hidden-file-input");
    const prose = document.getElementById("drop-zone-prose");
    const spinner = document.getElementById("upload-spinner-box");
    if(!zone || !input) return;

    zone.addEventListener('click', () => input.click());
    
    input.addEventListener('change', async () => {
        if(input.files.length === 0) return;
        
        const file = input.files[0];
        const formData = new FormData();
        formData.append("file", file);

        // Washa loading animation ya kurusha faili
        if(prose) prose.classList.add("hidden-box");
        if(spinner) spinner.classList.remove("hidden-box");

        try {
            const response = await fetch(`${API_URL}/upload`, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if(response.ok) {
                alert(`✅ Mzigo wa [${file.name}] umetupwa na kuhifadhiwa Telegram kwa mafanikio!`);
                pullServerData(); // Update kurasa upya
            } else {
                alert("Faili limekatazwa kuingia seva: " + result.error);
            }
        } catch {
            alert("Error: Imefeli kuungana na seva ya Heroku.");
        } finally {
            // Zima loading animation irudi kawaida
            if(prose) prose.classList.remove("hidden-box");
            if(spinner) spinner.classList.add("hidden-box");
            input.value = ""; // Safisha input
        }
    });
}

function grabUserIP() {
    fetch("https://api.ipify.org?format=json").then(r => r.json()).then(o => {
        const ipContainer = document.getElementById("user-ip");
        if(ipContainer) ipContainer.innerText = `IP: ${o.ip}`;
    }).catch(() => {});
}

function formatBytes(b) { return (b / 1024 / 1024).toFixed(2) + " MB"; }
