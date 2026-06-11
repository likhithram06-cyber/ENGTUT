# ENGTUT — Interactive 3D AI English Tutor Chatbot

ENGTUT is a premium, browser-based learning platform featuring **Nova**, an interactive 3D AI English tutor. The application combines advanced 3D character rendering, real-time procedural lip-syncing, conversational AI, and browser voice synthesis/recognition to create an immersive learning environment.

---

## 🌟 Key Features

### 1. Interactive 3D Avatar (Nova)
*   **Procedural Blinking & Breathing**: The 3D avatar features natural eye blinking, chest breathing cycles, and head-sway camera drifts to ensure realistic idle behavior.
*   **Locked Root Motion**: Restricts model translations and Y-axis rotation to keep the avatar perfectly centered and facing the camera at all times.
*   **Smooth Transitions**: Employs rapid `0.15s` animation transitions to prevent T-pose glitches.

### 2. Real-Time Viseme Lip Sync
*   **Phoneme Parsing**: Analyzes conversational responses on the fly, breaking text down into phoneme tokens (`A`, `B`, `E`, `U`, `F`, `D`, `X`).
*   **Morph Target Mapping**: Maps the visemes to the 3D model blendshapes in real time, synchronizing the avatar's lip movements with the synthesized audio track.

### 3. Conversational AI & Dynamic Emotions
*   **Dynamic Response Lengths**: Adjusts the detail and length of tutor explanations dynamically based on the student's message depth.
*   **Facial Expressions**: Automatically maps tutor responses to facial expressions (happy/smile, thinking, surprised, sad, neutral).
*   **Interactive Suggestion Chips**: Dynamically generates context-aware conversational path suggestions to help users choose what to practice.

### 4. Browser Voice Integration
*   **Voice Mode (Speech-to-Text)**: Standard HTML5 `SpeechRecognition` implementation allows student verbal replies.
*   **Voice Synthesis (Text-to-Speech)**: Local speech synthesis engine utilizing premium regional English voices.

### 5. Premium Draggable Split UI
*   **Custom Interface**: Premium dark layout featuring gold indicators, Spartan crimson buttons, and parchment-textured elements.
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
