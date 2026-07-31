import { useState } from "react";
import "./App.css";

import ChatBox from "./components/ChatBox";
import InputBar from "./components/InputBar";
import Guide from "./components/Guide";
import { sendChatMessage } from "./services/chatService";

type Message = {
  sender: "bot" | "user";
  text: string;
};

type ActiveTab = "chat" | "guide";

const initialMessages: Message[] = [
  {
    sender: "bot",
    text:
      "👋 Hello Student!\n\n" +
      "Welcome to your Personal Digital Logic Chatbot.\n\n" +
      "I can help explain and troubleshoot ECEL 212 Digital Logic Labs 1 through 5.",
  },
];

function App() {
  const [activeTab, setActiveTab] =
    useState<ActiveTab>("chat");

  const [messages, setMessages] =
    useState<Message[]>(initialMessages);

  const [input, setInput] = useState("");
  const [professorMode, setProfessorMode] =
    useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [selectedLab, setSelectedLab] =
    useState("All Labs");

  function clearChat() {
    setMessages([...initialMessages]);
    setInput("");
    setProfessorMode(false);
    setSelectedLab("All Labs");
  }

  async function sendMessage() {
    const studentQuestion = input.trim();

    if (studentQuestion === "" || isLoading) {
      return;
    }

    // Temporary Professor Mode login
    if (
      studentQuestion.toLowerCase() ===
      "/professor password123"
    ) {
      setProfessorMode(true);

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          sender: "user",
          text: studentQuestion,
        },
        {
          sender: "bot",
          text:
            "✅ Professor Mode Enabled\n\n" +
            "Professor editing features will be added next.",
        },
      ]);

      setInput("");
      return;
    }

    // Exit Professor Mode
    if (
      studentQuestion.toLowerCase() ===
      "/exit-professor"
    ) {
      setProfessorMode(false);

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          sender: "user",
          text: studentQuestion,
        },
        {
          sender: "bot",
          text: "Student Mode Enabled.",
        },
      ]);

      setInput("");
      return;
    }

    const userMessage: Message = {
      sender: "user",
      text: studentQuestion,
    };

    const conversationHistory = messages;

    setMessages((currentMessages) => [
      ...currentMessages,
      userMessage,
    ]);

    setInput("");
    setIsLoading(true);

    try {
      const labSearchContext: Record<string, string> = {
  "Lab 1":
    "Lab 1 Introduction to the Digital Logic Lab: safety, electricity, equipment, resistors, LEDs, breadboards, and WaveForms.",

  "Lab 2":
    "Lab 2 Schematics and Basic Logic Gates: 74xx04 NOT gate, 74xx08 AND gate, 74xx32 OR gate, pin layouts, truth tables, Analog Discovery, and Static I/O.",

  "Lab 3":
    "Lab 3 Digital Logic: four-input circuit using 74xx04 and 74xx08 ICs, inputs A B C D, output F, circuit testing, and truth table.",

  "Lab 4":
    "Lab 4 DeMorgan's Theorem: equivalent Boolean expressions, NOT AND OR gates, circuit comparison, and theoretical truth tables.",

  "Lab 5":
    "Lab 5 Boolean Algebra: Boolean identities, simplifying expressions, equivalent circuits, and truth-table verification.",
};

const questionForAI =
  selectedLab === "All Labs"
    ? studentQuestion
    : `
The student selected ${selectedLab}.

Search specifically for:
${labSearchContext[selectedLab]}

Only answer using information from ${selectedLab} of the ECEL212 manual.

Student question:
${studentQuestion}
`;

      const answer = await sendChatMessage(
        questionForAI,
        conversationHistory
      );

      const finalAnswer = professorMode
        ? `👨‍🏫 Professor Mode Active\n\n${answer}`
        : answer;

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          sender: "bot",
          text: finalAnswer,
        },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "The chatbot could not connect to the server.";

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          sender: "bot",
          text:
  "⚠️ I could not create an answer.\n\n" +
  errorMessage,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="app">
      <h1>🧠 Digital Logic AI Assistant</h1>

      <nav
        className="main-tabs"
        aria-label="Website sections"
      >
        <button
          type="button"
          className={`main-tab-button ${
            activeTab === "chat" ? "active" : ""
          }`}
          onClick={() => setActiveTab("chat")}
          aria-pressed={activeTab === "chat"}
        >
          Chat
        </button>

        <button
          type="button"
          className={`main-tab-button ${
            activeTab === "guide" ? "active" : ""
          }`}
          onClick={() => setActiveTab("guide")}
          aria-pressed={activeTab === "guide"}
        >
          Student Guide
        </button>
      </nav>

      {activeTab === "chat" ? (
        <section className="chat-page">
          <ChatBox messages={messages} />

          {isLoading && (
            <p className="loading-message">
              Searching Labs 1 through 5...
            </p>
          )}

          <div className="lab-selector">
            <label htmlFor="lab-select">
              Current lab:
            </label>

            <select
              id="lab-select"
              value={selectedLab}
              onChange={(event) =>
                setSelectedLab(event.target.value)
              }
              disabled={isLoading}
            >
              <option value="All Labs">
                All Labs
              </option>

              <option value="Lab 1">
                Lab 1
              </option>

              <option value="Lab 2">
                Lab 2
              </option>

              <option value="Lab 3">
                Lab 3
              </option>

              <option value="Lab 4">
                Lab 4
              </option>

              <option value="Lab 5">
                Lab 5
              </option>
            </select>
          </div>

          <InputBar
            input={input}
            setInput={setInput}
            sendMessage={sendMessage}
          />

          <div className="chat-actions">
            <button
              type="button"
              className="clear-chat-button"
              onClick={clearChat}
              disabled={isLoading}
            >
              Clear Chat / Start Over
            </button>
          </div>
        </section>
      ) : (
        <Guide
          onGoToChat={() =>
            setActiveTab("chat")
          }
          onUseQuestion={(question) => {
            setInput(question);
            setActiveTab("chat");
          }}
        />
      )}
    </div>
  );
}

export default App;
