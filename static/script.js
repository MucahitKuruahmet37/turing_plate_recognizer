// Frontend logic for Turing Machine Plate Recognizer Simulator

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const plateInput = document.getElementById('plate-input');
    const validationMsg = document.getElementById('validation-msg');
    const btnSimulate = document.getElementById('btn-simulate');
    const btnReset = document.getElementById('btn-reset');
    const btnPrev = document.getElementById('btn-prev');
    const btnPlay = document.getElementById('btn-play');
    const btnNext = document.getElementById('btn-next');
    const speedSlider = document.getElementById('speed-slider');
    const speedVal = document.getElementById('speed-val');
    const systemStatus = document.getElementById('system-status');
    const scanStateBadge = document.getElementById('scan-state-badge');
    const plateNumbers = document.getElementById('plate-numbers');
    const tapeWrapper = document.getElementById('tape-wrapper');
    const headPosDisplay = document.getElementById('head-pos');
    const currentStateDisplay = document.getElementById('current-state');
    const stateDescDisplay = document.getElementById('state-desc');
    const stepCounterDisplay = document.getElementById('step-counter');
    const progressBar = document.getElementById('progress-bar');
    const actionRead = document.getElementById('action-read');
    const actionDesc = document.getElementById('action-desc');
    const resultCard = document.getElementById('result-card');
    const barrierIcon = document.getElementById('barrier-icon');
    const resOutcome = document.getElementById('res-outcome');
    const resDetail = document.getElementById('res-detail');

    // Rule inspector elements
    const ruleState = document.getElementById('rule-state');
    const ruleRead = document.getElementById('rule-read');
    const ruleNextState = document.getElementById('rule-next-state');
    const ruleWrite = document.getElementById('rule-write');
    const ruleMove = document.getElementById('rule-move');
    const activeRuleBox = document.getElementById('active-rule-box');

    // Simulation variables
    let steps = [];
    let currentStepIndex = 0;
    let playIntervalId = null;
    let isPlaying = false;
    let speed = 400; // ms
    let originalPlate = "";

    // State explanations in Turkish
    const stateExplanations = {
        'q0': 'İlk karakter kontrolü: Rakam (0-9) bekleniyor.',
        'q1': 'İkinci karakter kontrolü: Rakam (0-9) bekleniyor.',
        'q2': 'Üçüncü karakter kontrolü: Büyük harf (A-Z) bekleniyor.',
        'q3': 'Dördüncü karakter kontrolü: Büyük harf (A-Z) bekleniyor.',
        'q4': 'Beşinci karakter kontrolü: Rakam (0-9) bekleniyor.',
        'q5': 'Altıncı karakter kontrolü: Rakam (0-9) bekleniyor.',
        'q6': 'Yedinci karakter kontrolü: Rakam (0-9) bekleniyor.',
        'q7': 'Uzunluk kontrolü: 8. karakterin boşluk (_) olması bekleniyor.',
        'halt_accept': 'KABUL: Plaka formatı kurallara tamamen uygun!',
        'halt_reject': 'RED: Beklenmeyen karakter türü veya uzunluk hatası!'
    };

    // Auto capitalize inputs and validate
    plateInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.toUpperCase();
        validateInput();
    });

    function validateInput() {
        const plate = plateInput.value.trim();
        const alphaNumRegex = /^[A-Z0-9]*$/;

        if (!plate) {
            validationMsg.textContent = "Lütfen bir plaka girin.";
            btnSimulate.disabled = true;
            return false;
        }

        if (!alphaNumRegex.test(plate)) {
            validationMsg.textContent = "Plaka sadece rakam ve harf içermelidir.";
            btnSimulate.disabled = true;
            return false;
        }

        validationMsg.textContent = "";
        btnSimulate.disabled = false;
        return true;
    }

    validateInput();

    // Load Test Scenarios
    document.querySelectorAll('.btn-test').forEach(btn => {
        btn.addEventListener('click', () => {
            plateInput.value = btn.getAttribute('data-plate');
            if (validateInput()) {
                resetSimulation();
                btnSimulate.click();
            }
        });
    });

    // Speed Control
    speedSlider.addEventListener('input', (e) => {
        speed = parseInt(e.target.value);
        speedVal.textContent = speed + "ms";
        if (isPlaying) {
            pauseSimulation();
            playSimulation();
        }
    });

    // Simulate Button Click
    btnSimulate.addEventListener('click', async () => {
        const plate = plateInput.value.trim();
        originalPlate = plate;

        btnSimulate.disabled = true;
        btnSimulate.textContent = "Taranıyor...";

        try {
            const response = await fetch('/api/validate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ plate: plate })
            });

            if (!response.ok) {
                throw new Error("Sunucu simülasyon hatası verdi.");
            }

            const data = await response.json();
            steps = data.steps;

            currentStepIndex = 0;
            resultCard.style.display = 'none';

            // Enable control buttons
            btnReset.disabled = false;
            btnPrev.disabled = true;
            btnPlay.disabled = false;
            btnNext.disabled = false;

            systemStatus.textContent = "TARIYOR...";
            systemStatus.className = "system-status active";
            
            scanStateBadge.textContent = "TARIYOR";
            scanStateBadge.className = "scan-state-badge active";

            renderStep(0);
            playSimulation();

        } catch (error) {
            validationMsg.textContent = "Hata: " + error.message;
        } finally {
            btnSimulate.disabled = false;
            btnSimulate.textContent = "Kamerayı Çalıştır";
        }
    });

    // Reset Simulation
    btnReset.addEventListener('click', () => {
        resetSimulation();
    });

    function resetSimulation() {
        pauseSimulation();
        steps = [];
        currentStepIndex = 0;
        originalPlate = "";

        btnReset.disabled = true;
        btnPrev.disabled = true;
        btnPlay.disabled = true;
        btnPlay.textContent = "▶";
        btnNext.disabled = true;

        systemStatus.textContent = "SİSTEM HAZIR";
        systemStatus.className = "system-status";

        scanStateBadge.textContent = "BEKLEMEDE";
        scanStateBadge.className = "scan-state-badge";

        plateNumbers.innerHTML = '<span class="plate-placeholder">PLAKA YÜKLENİYOR</span>';
        tapeWrapper.innerHTML = '<div class="empty-tape-msg">Lütfen kamerayı başlatın</div>';
        tapeWrapper.style.transform = 'translateX(0)';

        headPosDisplay.textContent = 'Kafa: Cell 0';
        currentStateDisplay.textContent = '-';
        stateDescDisplay.textContent = 'Girdi bekleniyor';
        stepCounterDisplay.textContent = '0 / 0';
        progressBar.style.width = '0%';
        actionRead.textContent = '-';
        actionDesc.textContent = 'Karakter analizi';

        ruleState.textContent = '-';
        ruleRead.textContent = '-';
        ruleNextState.textContent = '-';
        ruleWrite.textContent = '-';
        ruleMove.textContent = '-';
        activeRuleBox.className = 'transition-rule-viewer';

        resultCard.style.display = 'none';
        resultCard.className = 'result-card glass-card';
    }

    // Play/Pause Playback
    btnPlay.addEventListener('click', () => {
        if (isPlaying) {
            pauseSimulation();
        } else {
            playSimulation();
        }
    });

    function playSimulation() {
        isPlaying = true;
        btnPlay.textContent = "⏸";
        btnPlay.setAttribute('title', 'Durdur');

        playIntervalId = setInterval(() => {
            if (currentStepIndex < steps.length - 1) {
                currentStepIndex++;
                renderStep(currentStepIndex);
            } else {
                pauseSimulation();
            }
        }, speed);
    }

    function pauseSimulation() {
        isPlaying = false;
        btnPlay.textContent = "▶";
        btnPlay.setAttribute('title', 'Oynat');
        if (playIntervalId) {
            clearInterval(playIntervalId);
            playIntervalId = null;
        }
    }

    // Next/Prev Buttons
    btnPrev.addEventListener('click', () => {
        pauseSimulation();
        if (currentStepIndex > 0) {
            currentStepIndex--;
            renderStep(currentStepIndex);
        }
    });

    btnNext.addEventListener('click', () => {
        pauseSimulation();
        if (currentStepIndex < steps.length - 1) {
            currentStepIndex++;
            renderStep(currentStepIndex);
        }
    });

    // Render single step visuals
    function renderStep(index) {
        if (!steps || steps.length === 0 || index >= steps.length) return;

        const step = steps[index];
        const tapeStr = step.tape;
        const headPos = step.head;

        btnPrev.disabled = (index === 0);
        btnNext.disabled = (index === steps.length - 1);

        // 1. Render Plate Viewport with scanner glow on current character
        plateNumbers.innerHTML = '';
        for (let i = 0; i < originalPlate.length; i++) {
            const charSpan = document.createElement('span');
            charSpan.className = 'plate-char';
            charSpan.textContent = originalPlate[i];
            
            // Highlight character if head is pointing to it
            if (i === headPos && step.state !== 'halt_accept' && step.state !== 'halt_reject') {
                charSpan.classList.add('scanning');
            }
            plateNumbers.appendChild(charSpan);
        }

        // 2. Render Tape
        tapeWrapper.innerHTML = '';
        const cellOffset = 44; // Cell size (38px) + Gap (6px)
        const padCount = 10;
        const paddedTape = "_".repeat(padCount) + tapeStr + "_".repeat(padCount);
        const adjustedHead = headPos + padCount;

        for (let i = 0; i < paddedTape.length; i++) {
            const cell = document.createElement('div');
            cell.className = 'tape-cell';
            cell.textContent = paddedTape[i];
            if (i === adjustedHead) {
                cell.classList.add('active-head');
            }
            tapeWrapper.appendChild(cell);
        }

        // Scroll tape viewport
        tapeWrapper.style.transform = `translateX(calc(-${adjustedHead * cellOffset}px - 19px))`;

        // 3. Update Text Info
        headPosDisplay.textContent = `Kafa: Cell ${headPos}`;
        currentStateDisplay.textContent = step.state;
        stateDescDisplay.textContent = stateExplanations[step.state] || 'Plaka taranıyor...';
        stepCounterDisplay.textContent = `${index} / ${steps.length - 1}`;

        // Progress bar
        const pct = (index / (steps.length - 1)) * 100;
        progressBar.style.width = pct + "%";

        // Read character display
        actionRead.textContent = step.read === '_' ? 'BOŞLUK (_)' : (step.read || '-');
        
        // Describe what digit/letter is expected based on state
        if (['q0', 'q1', 'q4', 'q5', 'q6'].includes(step.state)) {
            actionDesc.textContent = "Rakam (0-9) bekleniyor";
        } else if (['q2', 'q3'].includes(step.state)) {
            actionDesc.textContent = "Büyük Harf (A-Z) bekleniyor";
        } else if (step.state === 'q7') {
            actionDesc.textContent = "Bant sonu boşluğu (_) bekleniyor";
        } else {
            actionDesc.textContent = "Analiz tamamlandı";
        }

        // 4. Update Transition Rule display
        if (step.write && step.next_state) {
            ruleState.textContent = step.state;
            ruleRead.textContent = step.read || '_';
            ruleNextState.textContent = step.next_state;
            ruleWrite.textContent = step.write;
            ruleMove.textContent = step.move === 'R' ? 'Sağ (R)' : (step.move === 'L' ? 'Sol (L)' : '-');
            activeRuleBox.className = 'transition-rule-viewer active-running';
        } else {
            ruleState.textContent = '-';
            ruleRead.textContent = '-';
            ruleNextState.textContent = '-';
            ruleWrite.textContent = '-';
            ruleMove.textContent = '-';
            activeRuleBox.className = 'transition-rule-viewer';
        }

        // 5. Handle Acceptance / Rejection on Final Step
        if (index === steps.length - 1) {
            const isAccept = step.state === 'halt_accept';
            
            // Update System Status Badges
            systemStatus.textContent = isAccept ? "KABUL EDİLDİ" : "REDDEDİLDİ";
            systemStatus.className = isAccept ? "system-status accept" : "system-status reject";

            scanStateBadge.textContent = isAccept ? "KABUL" : "RED";
            scanStateBadge.className = isAccept ? "scan-state-badge accept" : "scan-state-badge reject";

            // Update Barrier Outcome Card
            resultCard.style.display = 'block';
            if (isAccept) {
                resultCard.className = 'result-card glass-card outcome-accept';
                barrierIcon.textContent = '🔓';
                resOutcome.textContent = 'GEÇİŞ SERBEST';
                resDetail.textContent = 'Araç plakası format kurallarına uygun (NNLLNNN). Otopark bariyeri açıldı.';
            } else {
                resultCard.className = 'result-card glass-card outcome-reject';
                barrierIcon.textContent = '🔒';
                resOutcome.textContent = 'GEÇİŞ ENGELLENDİ';
                resDetail.textContent = `Hatalı plaka formatı! Kural dışı karakter veya uzunluk hatası (${step.state} durumunda durdu). Bariyer kapalı kaldı.`;
            }
        }
    }
});
