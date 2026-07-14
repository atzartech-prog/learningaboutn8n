// App.js: Logika Belajar n8n & Simulator Interaktif

document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initTheme();
    initSimulator();
    initQuiz();
    setupProgressBar();
});

// ==========================================
// 1. NAVIGASI TABS & PROGRESS BAR
// ==========================================
function initNavigation() {
    const navLinks = document.querySelectorAll(".nav-menu .nav-link");
    const sections = document.querySelectorAll(".content-section");

    // Handle Header Logo Click
    document.getElementById("header-logo").addEventListener("click", () => {
        switchSection("belajar-konsep");
    });

    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const targetId = link.getAttribute("href").substring(1);
            switchSection(targetId);
        });
    });

    // Hash change handler for routing
    window.addEventListener("hashchange", () => {
        const hash = window.location.hash.substring(1);
        if (hash) {
            switchSection(hash);
        }
    });

    // Default route
    if (window.location.hash) {
        switchSection(window.location.hash.substring(1));
    }
}

function switchSection(sectionId) {
    const targetSection = document.getElementById(sectionId);
    if (!targetSection) return;

    // Remove active from all sections and buttons
    document.querySelectorAll(".content-section").forEach(sec => sec.classList.remove("active"));
    document.querySelectorAll(".nav-menu .nav-link").forEach(link => link.classList.remove("active"));

    // Activate target
    targetSection.classList.add("active");
    
    // Find matching nav button
    const navBtn = document.getElementById(`nav-btn-${sectionId.replace("belajar-", "")}`);
    if (navBtn) {
        navBtn.classList.add("active");
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
    
    // Trigger canvas wire redraw if entering simulator
    if (sectionId === "belajar-simulasi") {
        setTimeout(redrawWires, 100);
    }
}

function setupProgressBar() {
    window.addEventListener("scroll", () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        document.getElementById("progress-bar").style.width = scrolled + "%";
    });
}

// ==========================================
// 2. CASE STUDY SWITCHER
// ==========================================
function switchCase(caseId) {
    // Hide all cases
    document.querySelectorAll(".case-content").forEach(content => {
        content.classList.remove("active");
    });
    // Remove active tab style
    document.querySelectorAll(".case-tab").forEach(tab => {
        tab.classList.remove("active");
    });

    // Show selected case
    document.getElementById(caseId).classList.add("active");
    
    // Add active style to triggering tab button
    const activeBtn = Array.from(document.querySelectorAll(".case-tab")).find(btn => 
        btn.getAttribute("onclick").includes(caseId)
    );
    if (activeBtn) activeBtn.classList.add("active");
}

// Make globally accessible
window.switchCase = switchCase;

// ==========================================
// 3. THEME TOGGLE (DARK / LIGHT)
// ==========================================
function initTheme() {
    const themeBtn = document.getElementById("theme-btn");
    const themeIcon = themeBtn.querySelector(".theme-icon");

    // Check saved preference
    const savedTheme = localStorage.getItem("n8n-learn-theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
        themeIcon.textContent = "☀️";
    }

    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("light-theme");
        const isLight = document.body.classList.contains("light-theme");
        themeIcon.textContent = isLight ? "☀️" : "🌙";
        localStorage.setItem("n8n-learn-theme", isLight ? "light" : "dark");
    });
}

// ==========================================
// 4. WORKSPACE SIMULATOR
// ==========================================
let activeSlot = null; // Track which slot is being configured
let activeProcNode = null; // 'math' or 'filter' or null
let activeOutNode = null; // 'email' or 'telegram' or null
let selectedNodeEl = null; // Current active node on canvas

const nodeLibrary = {
    processor: [
        {
            id: 'math',
            logo: '🔢',
            title: 'Hitung Keuangan (Math)',
            subtitle: 'Biaya Potongan 10%',
            desc: 'Mengalikan angka omset kotor untuk mendapat laba bersih.'
        },
        {
            id: 'filter',
            logo: '❓',
            title: 'Saring Data (IF Filter)',
            subtitle: 'Omset > Limit',
            desc: 'Membuang data jika omset di bawah nominal yang ditentukan.'
        }
    ],
    output: [
        {
            id: 'email',
            logo: '✉️',
            title: 'Kirim Email Gmail',
            subtitle: 'bosbesar@toko.com',
            desc: 'Kirim laporan rekap data secara rapi ke atasan.'
        },
        {
            id: 'telegram',
            logo: '💬',
            title: 'Telegram Bot Send',
            subtitle: 'Kirim Chat Group',
            desc: 'Kirim notifikasi otomatis ke group Telegram operasional.'
        }
    ]
};

function initSimulator() {
    const canvas = document.getElementById("canvas-area");
    
    // Redraw wires when resizing window
    window.addEventListener("resize", redrawWires);
    
    // Track canvas scrolling to redraw wires
    canvas.addEventListener("scroll", redrawWires);

    // Setup node click selectors
    setupNodeSelector(document.getElementById("node-trigger"), "trigger");
    setupNodeSelector(document.getElementById("node-processor"), "processor");
    setupNodeSelector(document.getElementById("node-output"), "output");

    // Close Modal on background click
    const modal = document.getElementById("node-library-modal");
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeNodeLibrary();
    });

    // Reset button
    document.getElementById("btn-reset-workflow").addEventListener("click", resetWorkflow);

    // Run Button
    document.getElementById("btn-run-workflow").addEventListener("click", runWorkflowExecution);

    // Clear Console
    document.getElementById("btn-clear-console").addEventListener("click", () => {
        const consoleLogs = document.getElementById("console-logs");
        consoleLogs.innerHTML = `<span class="log-neutral">[System] Console log dibersihkan.</span>`;
    });

    // Init wire positions
    setTimeout(redrawWires, 200);
}

function setupNodeSelector(nodeEl, nodeType) {
    nodeEl.addEventListener("click", (e) => {
        // Prevent click if clicking delete button inside node
        if (e.target.classList.contains("node-delete-btn")) return;
        
        // Highlight active node
        document.querySelectorAll(".canvas-node").forEach(n => n.classList.remove("active-node"));
        nodeEl.classList.add("active-node");
        selectedNodeEl = nodeEl;

        // Show corresponding configuration panel
        showConfigForm(nodeType);
    });
}

function showConfigForm(nodeType) {
    // Hide all forms
    document.getElementById("empty-config-msg").style.display = "none";
    document.querySelectorAll(".node-config-form").forEach(form => form.style.display = "none");

    if (nodeType === "trigger") {
        document.getElementById("config-form-trigger").style.display = "flex";
    } else if (nodeType === "processor") {
        if (activeProcNode) {
            document.getElementById(`config-form-proc-${activeProcNode}`).style.display = "flex";
        } else {
            document.getElementById("empty-config-msg").style.display = "block";
        }
    } else if (nodeType === "output") {
        if (activeOutNode) {
            document.getElementById(`config-form-out-${activeOutNode}`).style.display = "flex";
        } else {
            document.getElementById("empty-config-msg").style.display = "block";
        }
    }
}

// Show library modal
window.showNodeLibrary = function(slotNum) {
    activeSlot = slotNum;
    const modal = document.getElementById("node-library-modal");
    const title = document.getElementById("modal-title");
    const container = document.getElementById("library-grid-container");

    container.innerHTML = "";
    modal.classList.add("active");

    if (slotNum === 1) {
        title.textContent = "Tambahkan Node Pemroses Data";
        nodeLibrary.processor.forEach(node => {
            const el = document.createElement("div");
            el.className = "library-item";
            el.innerHTML = `
                <div class="lib-icon">${node.logo}</div>
                <div class="lib-title">${node.title}</div>
                <div class="lib-desc">${node.desc}</div>
            `;
            el.onclick = () => selectNodeFromLibrary(slotNum, node.id);
            container.appendChild(el);
        });
    } else if (slotNum === 2) {
        title.textContent = "Tambahkan Node Aksi / Output";
        nodeLibrary.output.forEach(node => {
            const el = document.createElement("div");
            el.className = "library-item";
            el.innerHTML = `
                <div class="lib-icon">${node.logo}</div>
                <div class="lib-title">${node.title}</div>
                <div class="lib-desc">${node.desc}</div>
            `;
            el.onclick = () => selectNodeFromLibrary(slotNum, node.id);
            container.appendChild(el);
        });
    }
};

window.closeNodeLibrary = function() {
    document.getElementById("node-library-modal").classList.remove("active");
};

function selectNodeFromLibrary(slotNum, nodeId) {
    closeNodeLibrary();

    if (slotNum === 1) {
        activeProcNode = nodeId;
        const nodeInfo = nodeLibrary.processor.find(n => n.id === nodeId);
        const nodeEl = document.getElementById("node-processor");
        
        nodeEl.classList.remove("disabled");
        nodeEl.style.opacity = "1";
        
        document.getElementById("node-proc-logo").textContent = nodeInfo.logo;
        document.getElementById("node-proc-title").textContent = nodeInfo.title;
        document.getElementById("node-proc-sub").textContent = nodeInfo.subtitle;
        
        document.getElementById("add-btn-slot1").style.display = "none";
        
        // Auto trigger click to show config
        nodeEl.click();
    } else if (slotNum === 2) {
        activeOutNode = nodeId;
        const nodeInfo = nodeLibrary.output.find(n => n.id === nodeId);
        const nodeEl = document.getElementById("node-output");
        
        nodeEl.classList.remove("disabled");
        nodeEl.style.opacity = "1";
        
        document.getElementById("node-out-logo").textContent = nodeInfo.logo;
        document.getElementById("node-out-title").textContent = nodeInfo.title;
        document.getElementById("node-out-sub").textContent = nodeInfo.subtitle;
        
        document.getElementById("add-btn-slot2").style.display = "none";
        
        // Auto trigger click to show config
        nodeEl.click();
    }

    updateWorkflowStatus();
    redrawWires();
}

window.removeNode = function(slotNum) {
    if (slotNum === 2) {
        // Remove processor node
        activeProcNode = null;
        const nodeEl = document.getElementById("node-processor");
        nodeEl.classList.add("disabled");
        nodeEl.style.opacity = "0.4";
        document.getElementById("node-proc-logo").textContent = "❓";
        document.getElementById("node-proc-title").textContent = "Belum Dipilih";
        document.getElementById("node-proc-sub").textContent = "Klik '+' untuk pilih";
        document.getElementById("add-btn-slot1").style.display = "flex";
    } else if (slotNum === 3) {
        // Remove output node
        activeOutNode = null;
        const nodeEl = document.getElementById("node-output");
        nodeEl.classList.add("disabled");
        nodeEl.style.opacity = "0.4";
        document.getElementById("node-out-logo").textContent = "✉️";
        document.getElementById("node-out-title").textContent = "Belum Dipilih";
        document.getElementById("node-out-sub").textContent = "Klik '+' untuk pilih";
        document.getElementById("add-btn-slot2").style.display = "flex";
    }

    // Hide configurations
    document.getElementById("empty-config-msg").style.display = "block";
    document.querySelectorAll(".node-config-form").forEach(form => form.style.display = "none");
    document.querySelectorAll(".canvas-node").forEach(n => n.classList.remove("active-node"));

    updateWorkflowStatus();
    redrawWires();
};

function updateWorkflowStatus() {
    const statusText = document.getElementById("flow-status-text");
    const statusDot = document.getElementById("flow-status-dot");

    if (!activeProcNode && !activeOutNode) {
        statusText.textContent = "Draft Workflow - Menunggu Desain";
        statusDot.className = "w-status-dot inactive";
    } else if (activeProcNode && !activeOutNode) {
        statusText.textContent = "Setengah Selesai - Hubungkan Output";
        statusDot.className = "w-status-dot inactive";
    } else if (!activeProcNode && activeOutNode) {
        statusText.textContent = "Workflow Siap Dijalankan!";
        statusDot.className = "w-status-dot active";
    } else {
        statusText.textContent = "Workflow Lengkap & Siap ⚡";
        statusDot.className = "w-status-dot active";
    }
}

function resetWorkflow() {
    removeNode(2);
    removeNode(3);
    updateWorkflowStatus();
    redrawWires();
    
    const consoleLogs = document.getElementById("console-logs");
    consoleLogs.innerHTML = `<span class="log-neutral">[System] Alur direset kembali ke bentuk awal.</span>`;
}

// Drawing SVG lines (Wires)
function redrawWires() {
    const wire1 = document.getElementById("wire-1");
    const wire2 = document.getElementById("wire-2");
    
    const trigOut = document.getElementById("port-trig-out");
    const procIn = document.getElementById("port-proc-in");
    const procOut = document.getElementById("port-proc-out");
    const outIn = document.getElementById("port-out-in");

    // Node state checkers
    const isProcActive = activeProcNode !== null;
    const isOutActive = activeOutNode !== null;

    if (!isProcActive && !isOutActive) {
        // No wires
        wire1.setAttribute("d", "");
        wire2.setAttribute("d", "");
        return;
    }

    const startPt = getPortCoords(trigOut);

    if (isProcActive && isOutActive) {
        // Trig Out -> Proc In
        const midInPt = getPortCoords(procIn);
        drawBezier(wire1, startPt, midInPt);

        // Proc Out -> Out In
        const midOutPt = getPortCoords(procOut);
        const endPt = getPortCoords(outIn);
        drawBezier(wire2, midOutPt, endPt);
    } else if (isProcActive && !isOutActive) {
        // Trig Out -> Proc In
        const midInPt = getPortCoords(procIn);
        drawBezier(wire1, startPt, midInPt);
        wire2.setAttribute("d", "");
    } else if (!isProcActive && isOutActive) {
        // Trig Out -> Out In (Bypassing middle node)
        const endPt = getPortCoords(outIn);
        drawBezier(wire1, startPt, endPt);
        wire2.setAttribute("d", "");
    }
}

function getPortCoords(portEl) {
    const canvas = document.getElementById("canvas-area");
    const canvasRect = canvas.getBoundingClientRect();
    const portRect = portEl.getBoundingClientRect();
    
    return {
        x: portRect.left - canvasRect.left + (portRect.width / 2) + canvas.scrollLeft,
        y: portRect.top - canvasRect.top + (portRect.height / 2) + canvas.scrollTop
    };
}

function drawBezier(pathEl, start, end) {
    const dx = Math.abs(end.x - start.x);
    // Draw pretty curve
    const cp1x = start.x + dx * 0.45;
    const cp1y = start.y;
    const cp2x = end.x - dx * 0.45;
    const cp2y = end.y;
    
    pathEl.setAttribute('d', `M ${start.x} ${start.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${end.x} ${end.y}`);
}

// Simulation Playback Runner
function runWorkflowExecution() {
    if (!activeOutNode) {
        addConsoleLog("Gagal: Anda harus memasang minimal Node Output terlebih dahulu untuk menguji alur!", "error");
        return;
    }

    // Switch Panel to Output view
    document.getElementById("config-setup-tab").classList.remove("active");
    document.getElementById("config-output-tab").classList.add("active");

    const consoleLogs = document.getElementById("console-logs");
    consoleLogs.innerHTML = ""; // Clear console
    
    addConsoleLog("Memulai eksekusi alur kerja...", "info");

    const trigNode = document.getElementById("node-trigger");
    const procNode = document.getElementById("node-processor");
    const outNode = document.getElementById("node-output");
    
    const wire1 = document.getElementById("wire-1");
    const wire2 = document.getElementById("wire-2");

    // Reset animations classes
    trigNode.classList.remove("active-node");
    procNode.classList.remove("active-node");
    outNode.classList.remove("active-node");
    wire1.classList.remove("active-wire");
    wire2.classList.remove("active-wire");

    // Phase 1: Trigger fires
    setTimeout(() => {
        trigNode.classList.add("active-node");
        const intervalVal = document.getElementById("trigger-interval").value;
        addConsoleLog(`[Pemicu Aktif] Waktu tercapai (Cron: ${intervalVal}). Menarik data order awal.`, "success");
        addConsoleLog("Data Awal: " + JSON.stringify({ nama_pembeli: "Andi Wijaya", total_omset: 1500000, barang: "Kursi Gaming" }, null, 2), "neutral");
    }, 100);

    // Phase 2: Flow along wire 1
    setTimeout(() => {
        wire1.classList.add("active-wire");
        addConsoleLog("Mengalirkan data order ke langkah berikutnya...", "info");
    }, 1200);

    // Phase 3: Processor Node
    let currentOmset = 1500000;
    let currentLaba = 1500000;
    let executionStopped = false;

    setTimeout(() => {
        if (activeProcNode) {
            procNode.classList.add("active-node");
            if (activeProcNode === "math") {
                const multiplier = parseFloat(document.getElementById("math-multiplier").value) || 0.9;
                currentLaba = currentOmset * multiplier;
                addConsoleLog(`[Proses: Math] Mengalikan Omset (${currentOmset}) dengan ${multiplier}.`, "success");
                addConsoleLog(`Hasil Perhitungan: Laba Bersih = Rp ${currentLaba.toLocaleString('id-ID')}`, "success");
            } else if (activeProcNode === "filter") {
                const limit = parseFloat(document.getElementById("filter-limit").value) || 1000000;
                addConsoleLog(`[Proses: Saring Data] Mengecek omset Rp ${currentOmset.toLocaleString('id-ID')} apakah melebihi batas Rp ${limit.toLocaleString('id-ID')}...`, "info");
                if (currentOmset >= limit) {
                    addConsoleLog("Saring Cocok! Omset memenuhi syarat. Data diizinkan lewat.", "success");
                } else {
                    addConsoleLog("Saring Gagal: Omset di bawah batas minimum. Eksekusi DIHENTIKAN di sini.", "warning");
                    executionStopped = true;
                    wire2.classList.remove("active-wire");
                    outNode.classList.remove("active-node");
                }
            }
        } else {
            addConsoleLog("[Proses] Dilewati (Tidak ada Node Pemroses data terpasang).", "neutral");
        }
    }, 2400);

    // Phase 4: Flow along wire 2
    setTimeout(() => {
        if (executionStopped) return;
        if (activeProcNode) {
            wire2.classList.add("active-wire");
            addConsoleLog("Mengalirkan hasil pemrosesan ke tujuan akhir...", "info");
        }
    }, 3600);

    // Phase 5: Output Node
    setTimeout(() => {
        if (executionStopped) return;
        outNode.classList.add("active-node");
        
        if (activeOutNode === "email") {
            const emailTo = document.getElementById("email-to").value;
            const subject = document.getElementById("email-subject").value;
            addConsoleLog(`[Aksi: Gmail] Mengirim email laporan rekap.`, "success");
            addConsoleLog(`Tujuan: ${emailTo} | Subject: ${subject}`, "neutral");
            addConsoleLog(`Isi Email: "Halo Bos, Laporan omset hari ini Rp ${currentOmset.toLocaleString('id-ID')} dengan laba bersih Rp ${currentLaba.toLocaleString('id-ID')}."`, "neutral");
        } else if (activeOutNode === "telegram") {
            const chatId = document.getElementById("tg-chatid").value;
            const msgTemplate = document.getElementById("tg-msg").value;
            
            // Format template
            let finalMsg = msgTemplate
                .replace("{omset}", "Rp " + currentOmset.toLocaleString('id-ID'))
                .replace("{laba}", "Rp " + currentLaba.toLocaleString('id-ID'));

            addConsoleLog(`[Aksi: Telegram] Mengirim notifikasi bot ke Chat ID: ${chatId}`, "success");
            addConsoleLog(`Teks Terkirim:\n${finalMsg}`, "neutral");
        }
        
        addConsoleLog("🎉 ALUR KERJA SUKSES DISELESAIKAN!", "success");
    }, 4800);
}

function addConsoleLog(text, type = "info") {
    const consoleLogs = document.getElementById("console-logs");
    const logSpan = document.createElement("span");
    logSpan.className = `log-${type}`;
    logSpan.innerText = text;
    consoleLogs.appendChild(logSpan);
    consoleLogs.scrollTop = consoleLogs.scrollHeight;
}

// ==========================================
// 5. KUIS INTERAKTIF
// ==========================================
const quizQuestions = [
    {
        question: "Kamu ingin mengotomatiskan kirim laporan keuangan setiap hari Senin jam 09.00 pagi. Node n8n mana yang harus kamu gunakan sebagai pemicu awal (Trigger)?",
        options: [
            "Google Sheets Trigger",
            "Schedule / Cron Trigger",
            "Webhook Trigger",
            "Gmail Send Node"
        ],
        answer: 1,
        explanation: "Schedule/Cron Trigger dipakai jika pemicu alurnya berdasarkan jadwal waktu yang rutin (seperti hari, jam, atau menit tertentu)."
    },
    {
        question: "Sebuah link khusus dari n8n yang berguna untuk menerima kiriman data dari aplikasi luar (seperti WhatsApp API atau Form Online) secara langsung disebut...",
        options: [
            "Database Connector",
            "Execution Log",
            "Webhook",
            "JSON parser"
        ],
        answer: 2,
        explanation: "Webhook bertindak seperti bel pintu digital. Saat sistem luar memencet tombol, dia mengirim data langsung ke pintu Webhook n8n."
    },
    {
        question: "Format penulisan data yang mengalir antar node di dalam n8n berbentuk pasangan nama kunci (key) dan nilai (value) yang disebut format...",
        options: [
            "HTML",
            "XML",
            "JSON",
            "TXT"
        ],
        answer: 2,
        explanation: "n8n menggunakan format standar JSON untuk mengirimkan surat digital terstruktur antar simpul tugas (Nodes)."
    },
    {
        question: "Jika kamu ingin menyaring data transaksi, di mana notifikasi hanya dikirim apabila 'harga_beli' lebih besar dari Rp 50.000, Node apa yang kamu pasang?",
        options: [
            "IF / Filter Node",
            "Gmail Node",
            "Set Node",
            "Merge Node"
        ],
        answer: 0,
        explanation: "Node IF (atau Filter) digunakan untuk mencabangkan jalan data berdasarkan kondisi logika tertentu (seperti perbandingan angka atau kecocokan teks)."
    },
    {
        question: "Apa keuntungan utama n8n jika dibandingkan dengan platform kompetitor seperti Zapier atau Make.com?",
        options: [
            "Hanya bisa diakses pakai bahasa pemrograman khusus.",
            "Bisa di-host sendiri gratis di komputer/VPS tanpa batas kuota eksekusi.",
            "Tidak butuh koneksi internet sama sekali untuk menyambung Google Drive.",
            "Tampilannya berupa command line teks tanpa grafis."
        ],
        answer: 1,
        explanation: "n8n berskala open-source/fair-code yang memungkinkan pengguna melakukan Self-Host di VPS sendiri sehingga gratis tanpa bayar biaya bulanan per alur kerja."
    }
];

let currentQuestionIdx = 0;
let userScore = 0;
let answerSelected = false;

function initQuiz() {
    // Show first question
    loadQuizQuestion();

    // Next Button listener
    document.getElementById("btn-next-quiz").addEventListener("click", () => {
        currentQuestionIdx++;
        if (currentQuestionIdx < quizQuestions.length) {
            loadQuizQuestion();
        } else {
            showQuizResults();
        }
    });
}

function loadQuizQuestion() {
    answerSelected = false;
    document.getElementById("btn-next-quiz").style.display = "none";
    
    const feedbackBox = document.getElementById("quiz-feedback-box");
    feedbackBox.style.display = "none";
    feedbackBox.className = "quiz-feedback-box";

    // Progress
    document.getElementById("quiz-curr-idx").textContent = currentQuestionIdx + 1;
    document.getElementById("quiz-total-idx").textContent = quizQuestions.length;
    
    const progressPercent = ((currentQuestionIdx + 1) / quizQuestions.length) * 100;
    document.getElementById("quiz-progress-inner").style.width = `${progressPercent}%`;

    // Question
    const qData = quizQuestions[currentQuestionIdx];
    document.getElementById("quiz-q-title").textContent = qData.question;

    // Options
    const optContainer = document.getElementById("quiz-options-container");
    optContainer.innerHTML = "";
    
    qData.options.forEach((optText, index) => {
        const btn = document.createElement("button");
        btn.className = "quiz-opt";
        btn.textContent = optText;
        btn.onclick = () => selectQuizOption(index);
        optContainer.appendChild(btn);
    });
}

function selectQuizOption(selectedIndex) {
    if (answerSelected) return; // Prevent multiple clicks
    answerSelected = true;

    const qData = quizQuestions[currentQuestionIdx];
    const options = document.querySelectorAll("#quiz-options-container .quiz-opt");
    const feedbackBox = document.getElementById("quiz-feedback-box");

    // Check answer
    if (selectedIndex === qData.answer) {
        options[selectedIndex].classList.add("correct");
        userScore += 20; // 5 questions total = 100 points
        feedbackBox.textContent = `✅ Benar! ${qData.explanation}`;
        feedbackBox.classList.add("show-info");
    } else {
        options[selectedIndex].classList.add("incorrect");
        options[qData.answer].classList.add("correct");
        feedbackBox.textContent = `❌ Kurang Tepat. ${qData.explanation}`;
        feedbackBox.classList.add("show-info");
    }

    // Show Next Button
    document.getElementById("btn-next-quiz").style.display = "block";
}

function showQuizResults() {
    // Hide question box
    document.getElementById("quiz-question-box").style.display = "none";
    document.getElementById("quiz-feedback-box").style.display = "none";
    document.getElementById("btn-next-quiz").style.display = "none";

    // Show Result Screen
    const resultScreen = document.getElementById("quiz-result-screen");
    resultScreen.style.display = "block";

    document.getElementById("user-score").textContent = userScore;
    
    const evalText = document.getElementById("result-evaluation");
    if (userScore >= 80) {
        evalText.textContent = "Luar biasa! Pemahamanmu sangat tajam. Kamu sudah siap mengotomatiskan bisnismu sendiri pakai n8n!";
    } else if (userScore >= 60) {
        evalText.textContent = "Bagus! Kamu sudah memahami dasar-dasarnya dengan baik. Silakan coba simulator canvas untuk memperdalam lagi.";
    } else {
        evalText.textContent = "Kurang sedikit lagi! Bacalah bagian Konsep Dasar sekali lagi dan coba uji pemahamanmu kembali.";
    }
}

window.restartQuiz = function() {
    currentQuestionIdx = 0;
    userScore = 0;
    
    // Switch elements back
    document.getElementById("quiz-question-box").style.display = "block";
    document.getElementById("quiz-result-screen").style.display = "none";
    
    loadQuizQuestion();
};
