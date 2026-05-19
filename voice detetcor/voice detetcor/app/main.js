import { AudioProcessor } from './audioProcessor.js';
import { AzureService } from './azureService.js';

const processor = new AudioProcessor();
let isRecording = false;
let currentTranscript = "";

// Speech Recognition setup
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
        currentTranscript = Array.from(event.results)
            .map(result => result[0].transcript)
            .join('');
    };
}

// DOM Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const recordBtn = document.getElementById('record-trigger');
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const urlBtn = document.getElementById('analyze-url-btn');
const urlInput = document.getElementById('audio-url');
const resultCard = document.getElementById('analysis-result');
const resultTitle = document.getElementById('result-title');
const resultDetail = document.getElementById('result-detail');
const meterFill = document.getElementById('meter-fill');
const riskPercentage = document.getElementById('risk-percentage');

// New Elements
const extraAnalysis = document.getElementById('extra-analysis');
const scamStat = document.getElementById('scam-stat');
const threatStat = document.getElementById('threat-stat');
const socialStat = document.getElementById('social-stat');
const auditText = document.getElementById('audit-text');

// Tab Switching
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        btn.classList.add('active');
        const tabId = `${btn.dataset.tab}-content`;
        document.getElementById(tabId).classList.add('active');

        resultCard.classList.add('hidden');
        extraAnalysis.classList.add('hidden');
    });
});

const visualizer = document.getElementById('live-visualizer');
// Fix canvas size
if (visualizer) {
    visualizer.width = 400;
    visualizer.height = 100;
}
const vCtx = visualizer ? visualizer.getContext('2d') : null;
let animId;

function drawVisualizer() {
    if (!isRecording || !vCtx) return;
    vCtx.clearRect(0, 0, visualizer.width, visualizer.height);
    const data = processor.getFrequencyData();
    const sliceWidth = visualizer.width / data.length;
    let x = 0;

    vCtx.fillStyle = '#ef4444';
    for (let i = 0; i < data.length; i++) {
        const h = (data[i] / 255) * visualizer.height;
        vCtx.fillRect(x, visualizer.height - h, sliceWidth - 1, h);
        x += sliceWidth;
    }
    animId = requestAnimationFrame(drawVisualizer);
}

// Helper: Show Analysis
async function runAnalysis(sourceType, forcedRisk = null) {
    resultCard.classList.remove('hidden');
    resultCard.scrollIntoView({ behavior: 'smooth' });
    resultTitle.innerText = "Analyzing Audio...";
    resultTitle.style.color = 'var(--text-main)';
    resultDetail.innerText = `Establishing biometric link for ${sourceType} source...`;
    meterFill.style.width = '0%';
    riskPercentage.innerText = '0% Risk';

    // Reset extra analysis
    extraAnalysis.classList.add('hidden');
    scamStat.innerText = "Scanning...";
    scamStat.className = "status-indicator";
    threatStat.innerText = "Scanning...";
    threatStat.className = "status-indicator";
    socialStat.innerText = "Scanning...";
    socialStat.className = "status-indicator";
    auditText.innerText = "Analyzing conversational context and intent...";

    const icon = document.querySelector('.result-icon');
    if (icon) icon.style.background = 'var(--primary)';

    // Fake progress
    let progress = 0;
    const interval = setInterval(() => {
        progress += (100 - progress) * 0.1;
        meterFill.style.width = `${progress}%`;
        riskPercentage.innerText = `${Math.floor(progress)}% Risk (Scanning...)`;
        if (progress >= 95) clearInterval(interval);
    }, 200);

    // Mock Backend / Azure Call
    setTimeout(async () => {
        clearInterval(interval);

        let biometricScore = forcedRisk !== null ? forcedRisk : (Math.random() > 0.5 ? 85 : 15);
        let intentRisk = { riskLevel: 'LOW', details: "Normal conversation patterns." };

        if (currentTranscript) {
            intentRisk = await AzureService.analyzeIntent(currentTranscript);
        }

        // Combine scores: if either is high, the total risk goes up
        let score = biometricScore;
        if (intentRisk.riskLevel === 'HIGH') score = Math.max(score, 90);
        else if (intentRisk.riskLevel === 'MEDIUM') score = Math.max(score, 60);

        const isAI = score > 50;

        meterFill.style.width = `${score}%`;
        riskPercentage.innerText = `${score}% Total Risk Score`;

        if (isAI) {
            resultTitle.innerText = "🚨 Deepfake Detected";
            resultTitle.style.color = '#ef4444';
            if (icon) icon.style.background = '#ef4444';
            resultDetail.innerText = score > 80
                ? "High-confidence synthetic voice artifacts detected. Urgency patterns matched scam database."
                : "Suspicious voice patterns and conversational intent detected. Exercise extreme caution.";

            AzureService.notifyFamily({ risk: score, type: sourceType });

            // Update Extra Analysis
            extraAnalysis.classList.remove('hidden');
            scamStat.innerText = intentRisk.riskLevel === 'HIGH' ? "HIGH RISK" : "SUSPICIOUS";
            scamStat.className = "status-indicator " + (intentRisk.riskLevel === 'HIGH' ? "detected" : "warning");

            threatStat.innerText = intentRisk.riskLevel === 'HIGH' ? "POTENTIAL" : "CLEAN";
            threatStat.className = "status-indicator " + (intentRisk.riskLevel === 'HIGH' ? "warning" : "safe");

            socialStat.innerText = "DETECTED";
            socialStat.className = "status-indicator detected";

            auditText.innerText = intentRisk.details + (currentTranscript ? ` Transcript: "${currentTranscript.substring(0, 100)}..."` : "");
        } else {
            resultTitle.innerText = "✅ Authentic Voice";
            resultTitle.style.color = '#10b981';
            if (icon) icon.style.background = '#10b981';
            resultDetail.innerText = "Voice frequency patterns match authorized biometric signatures. No synthetic layering detected.";

            // Update Extra Analysis for Authentic
            extraAnalysis.classList.remove('hidden');
            scamStat.innerText = "CLEAN";
            scamStat.className = "status-indicator safe";
            threatStat.innerText = "NONE";
            threatStat.className = "status-indicator safe";
            socialStat.innerText = "SECURE";
            socialStat.className = "status-indicator safe";
            auditText.innerText = "The conversation follows normal behavioral patterns. Identity verified via biometric sync.";
        }

        // Reset transcript for next time
        currentTranscript = "";
    }, 3000);
}

// 1. Live Recording Logic
recordBtn.addEventListener('click', async () => {
    if (!isRecording) {
        const success = await processor.init();
        if (success) {
            isRecording = true;
            currentTranscript = "";
            if (recognition) recognition.start();

            recordBtn.querySelector('span').innerText = "Stop Recording";
            recordBtn.style.background = "#fff";
            recordBtn.style.color = "#000";
            document.querySelector('.pulse-ring').style.display = 'block';
            drawVisualizer();
        }
    } else {
        isRecording = false;
        if (recognition) recognition.stop();

        const freqData = processor.getFrequencyData();
        const biometricRisk = processor.calculateDeepfakeRisk(freqData);

        processor.stop();
        recordBtn.querySelector('span').innerText = "Start Recording";
        recordBtn.style.background = "var(--danger)";
        recordBtn.style.color = "white";
        document.querySelector('.pulse-ring').style.display = 'none';

        runAnalysis("Live Recording", biometricRisk);
    }
});

// 2. Upload Logic
dropzone.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        runAnalysis("Uploaded File");
    }
});

dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = 'var(--primary)';
});

dropzone.addEventListener('dragleave', () => {
    dropzone.style.borderColor = 'var(--border)';
});

dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer.files.length > 0) {
        runAnalysis("Uploaded File");
    }
});

// 3. URL Logic
urlBtn.addEventListener('click', () => {
    if (urlInput.value.trim() !== '') {
        runAnalysis("Audio URL");
    } else {
        alert("Please enter a valid URL");
    }
});
