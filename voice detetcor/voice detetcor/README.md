# SafeVoice Guard | Imagine Cup 2026

**AI-Powered Deepfake Protection for Seniors**

SafeVoice Guard is a comprehensive safety solution designed to protect the most vulnerable from "Grandparent Scams" and AI voice-cloning fraud. By leveraging Azure AI services, we move beyond simple detection to active **Prevention, Protection, and Support**.

## 🌟 High-Impact Features

### 1. Trusted Voice "White-List" (Azure Speaker Recognition)
Families pre-record "Voice Signatures." Every call is verified against biometric patterns. If a caller sounds like a family member but fails signature verification, the app immediately flags it as a potential deepfake.

### 2. Live Intent Analysis (Azure OpenAI)
The app doesn't just listen to the *sound*; it listens to the *words*. Using Azure OpenAI, we analyze live transcripts for "Urgency Patterns" (e.g., "I'm in jail," "Send money now"). This behavior-based detection flags scams even if the voice cloning is perfect.

### 3. Family Notification Hub (Azure Functions)
In high-risk scenarios, the app automatically triggers a "Red Alert" SMS to pre-configured family contacts via Azure Functions, ensuring the senior is never alone in a moments of crisis.

### 4. Senior Accessibility Mode
Suspicious calls transform the UI into a high-visibility dashboard with giant, simple actions:
- **Safe Question Tool**: Generates a secret family question (e.g., "What was our first dog's name?") for the senior to read.
- **Panic Disconnect**: A large, easy-to-hit "End Call" button.

### 5. Post-Call Safety Report (Azure AI Language)
Summarizes the suspicious activity and provides a one-click button to report the fraud attempt to local authorities with digital forensics.

---

## 🚀 Pitch Tips for the Live Demo
**The Split-Screen Scenario:**
1. **Left Side**: Show a scammer using an AI Voice-Cloning tool to mimic a grandson.
2. **Right Side**: Show SafeVoice Guard on the senior's phone.
3. **The Moment**: As the scammer says "I need money for bail," watch the app turn **VIBRANT RED**, the risk meter hit **98%**, and the "Emergency Contact Notified" badge appear.

---

## 🛠️ Tech Stack
- **Frontend**: Vite + Vanilla JS (Modern, Fast, Minimal)
- **AI Core**: Web Audio API (Frequency Analysis)
- **Azure Integration**:
    - Azure AI Speech (Biometrics)
    - Azure OpenAI (Natural Language Intent)
    - Azure AI Language (Summarization)
    - Azure Functions (Notifications)

## 🏃 How to Run
1. Install dependencies: `npm install`
2. Start dev server: `npm run dev`
3. Click **"Start Monitoring"** to activate the detector.
4. Click **"Test Scam Demo"** to simulate a real-world attack.
