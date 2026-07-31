# Digital Logic AI Assistant
## ECEL 212 Labs 1–5

## 1. Project Overview

The Digital Logic AI Assistant is a browser-based tutoring application
designed to help undergraduate students understand and troubleshoot
ECEL 212 Digital Logic Labs 1 through 5.

The assistant answers questions using content extracted from the official
digital logic laboratory manual. Students can select their current lab,
ask questions, review example prompts, and receive step-by-step guidance.

The application does not replace physical laboratory work. It cannot
inspect a circuit, take measurements, verify damaged components, or
provide required instructor safety approval.

## 2. Supported Content

- Lab 1: Safety, electricity, equipment, resistors, LEDs, breadboards,
  and WaveForms installation
- Lab 2: Schematics and NOT, AND, and OR gates
- Lab 3: Building and testing a four-input digital circuit
- Lab 4: DeMorgan's Theorem
- Lab 5: Boolean Algebra

## 3. Main Features

- Real-time Gemini LLM responses
- Lab 1–5 manual retrieval
- Lab selection dropdown
- Student Guide tab
- Clickable example questions
- Truth-table and Markdown rendering
- Conversation memory
- Automatic chat scrolling
- Clear Chat / Start Over button
- Lab-specific retrieval
- Error handling for API limits and connection problems
- Response caching for repeated questions
- Student and temporary professor modes

## 4. System Architecture

Student Browser
        |
        v
React / TypeScript / Vite Frontend
        |
        | HTTPS POST /api/chat
        v
Node.js / Express Backend
        |
        | Searches selected lab content
        v
Extracted Labs 1–5 Text
        |
        | Approved context and student question
        v
Google Gemini API
        |
        v
Formatted response returned to the browser

## 5. Frontend Implementation

The frontend is stored in the client folder.

Technologies:

- React
- TypeScript
- Vite
- React Markdown
- CSS

Important components:

- App.tsx — Main application state and navigation
- ChatBox.tsx — Displays chatbot and student messages
- InputBar.tsx — Accepts and submits student questions
- Guide.tsx — Student instructions, examples, and troubleshooting
- chatService.ts — Sends requests to the backend API

## 6. Backend Implementation

The backend is stored in the server folder.

Technologies:

- Node.js
- Express
- CORS
- dotenv
- OpenAI-compatible Gemini client

The backend:

1. Loads the extracted Labs 1–5 manual text.
2. Separates the text into individual labs.
3. Detects the selected lab.
4. Retrieves relevant laboratory content.
5. Sends approved context and the question to Gemini.
6. Returns the generated response to the frontend.
7. Handles API errors, timeouts, and quota limits.
8. Caches repeated questions during the server session.

## 7. Required Resources

Software:

- Current Node.js LTS release
- npm
- Modern web browser
- Internet connection

Platforms:

- GitHub for source control
- Render for frontend and backend hosting
- Google AI Studio / Gemini API
- Google Drive for project delivery

Environment variables:

- GEMINI_API_KEY
- GEMINI_MODEL
- PORT
- VITE_API_URL

## 8. Security and Privacy

The Gemini API key is stored as a protected environment variable.
The real .env file is excluded from GitHub through .gitignore.

Students interact with the hosted frontend and do not receive or see the
API key.

The source repository should remain private because it contains course
manual content.

## 9. Local Installation

Backend:

1. Open the server folder.
2. Copy .env.example to .env.
3. Enter a valid Gemini API key.
4. Run `npm install`.
5. Run `node server.js`.

Frontend:

1. Open the client folder in a second terminal.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the displayed localhost URL.

## 10. Hosted Deployment

Backend:

- Render Web Service
- Root directory: server
- Build command: npm install
- Start command: node server.js
- Health path: /api/health

Frontend:

- Render Static Site
- Root directory: client
- Build command: npm install && npm run build
- Publish directory: dist
- VITE_API_URL points to the Render backend

## 11. Limitations

- Gemini usage is subject to API rate and quota limits.
- Render free services may require time to wake after inactivity.
- The chatbot cannot physically inspect circuits.
- AI responses should be checked against the official lab manual.
- Instructor or TA approval remains necessary for physical laboratory work.

## 12. Future Improvements

- Secure professor authentication
- Instructor dashboard
- Saved student sessions
- Uploadable circuit photographs
- More advanced circuit diagrams
- Labs beyond Lab 5
- Persistent database storage
- Expanded response caching
