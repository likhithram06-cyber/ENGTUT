# ENGTUT — Interactive 3D AI English Tutor Chatbot

ENGTUT is a premium, browser-based learning platform featuring **Nova**, an interactive 3D AI English tutor. The application combines advanced 3D character rendering, real-time procedural lip-syncing, conversational AI, and browser voice synthesis/recognition to create an immersive learning environment.

---

## 🌟 Key Features

### 1. Hands-Free Conversational Voice Mode
*   **Automatic VAD (Voice Activity Detection)**: Redesigned Voice Mode to support fully automatic turn-taking similar to ChatGPT Voice Mode. Detects when you speak and automatically submits the query after `1.5s` of silence.
*   **Auto-Turn Handshake**: Once Nova finishes speaking, the system automatically transitions back to Listening mode, creating a completely hands-free conversation flow.
*   **Visual State Badges**: Premium animated badges for **Listening** (pulsing green indicator and waveform), **Processing** (amber loader), and **Speaking** (red indicator and waveform) keep the user informed of active states.

### 2. Live Speech Transcription & Teleprompter
*   **Real-time Captioning**: Features a premium glassmorphic, blurred-backdrop container showing the user's speech (`You: "..."`) and reveals Nova's responses word-by-word as they speak.
*   **Bulletproof Fallback Engine**: Uses a custom hybrid typing timer fallback to guarantee transcriptions sync and scroll smoothly even in browser environments where native SpeechSynthesis boundary events fail.

### 3. Dedicated Interruption & Stop Controls
*   **Speech Abort Options**: Added immediate abort features in both modes to stop the avatar at any time:
    - **Voice Mode**: A dedicated Stop button appears on the right slot of the bottom control bar during speech.
    - **Chat Mode**: The Send button dynamically swaps to a crimson **`Stop ■`** button inside the message box while the avatar is speaking.

### 4. Interactive 3D Avatar (Nova)
*   **Procedural Blinking & Breathing**: The 3D avatar features natural eye blinking, chest breathing cycles, and head-sway camera drifts to ensure realistic idle behavior.
*   **Locked Root Motion & Panning**: Restricts model translations and Y-axis rotation to keep the avatar perfectly centered. Shipped a horizontal camera shift (`+0.12`) in Chat Mode to move the avatar slightly to the left for better screen balance.
*   **Smooth Transitions**: Employs rapid `0.15s` animation transitions to prevent T-pose glitches.

### 5. Viseme Lip Sync & TTS Pacing
*   **Phoneme Parsing & Lip Sync**: Dynamically parses spoken text and maps it to morph targets in real-time.
*   **Conversational Speech Speed**: Set a conversational voice speed rate of `1.08` to sound natural and warm, prioritizing premium regional English voices.

### 6. Conversational AI & Pronunciation Training
*   **Detailed IPA & Syllables**: The backend (Groq Llama 3.3) behaves as a professional language tutor, automatically rendering IPA phonetic notation, syllable breakdowns, and articulation tips when asked about word pronunciations.
*   **Interactive Suggestion Chips**: Generates context-aware conversational path suggestions in Chat Mode.

### 7. Premium Draggable Split UI
*   **Custom Layout**: Premium dark layout featuring gold indicators, Spartan crimson buttons, and parchment-textured elements.
*   **Interactive Split View**: Allows dragging the dividing line between the 3D canvas and the chat interface to adjust the layout dynamically.

---

## 🚀 Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   [Groq API Key](https://console.groq.com/)

---

### 📦 Installation & Setup

#### 1. Clone the repository
```bash
git clone https://github.com/likhithram06-cyber/ENGTUT.git
cd ENGTUT
```

#### 2. Configure the Backend Server
```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm install

# Set up your environment variables
cp .env.example .env
```
Open the `.env` file in the `backend` folder and add your Groq API key:
```env
GROQ_API_KEY=your_actual_groq_api_key_here
```

#### 3. Install Frontend Dependencies
```bash
# Navigate to the frontend directory
cd ../frontend

# Install dependencies
npm install
```

---

### 💻 Running the Application

To run the application locally, you will need to start both the backend server and the frontend development server.

#### Step 1: Start the Backend Server
In the `backend` directory, run:
```bash
npm start
```
*The server will start running at `http://localhost:3000`.*

#### Step 2: Start the Frontend Development Server
Open a new terminal window, navigate to the `frontend` directory, and run:
```bash
npm run dev
```
*Vite will compile the assets and spin up the dev server. Access the application in your browser at the URL shown in the terminal (usually `http://localhost:5173` or `http://localhost:5174`).*
