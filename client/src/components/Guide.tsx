interface GuideProps {
  onGoToChat: () => void;
  onUseQuestion: (question: string) => void;
}

const supportedLabs = [
  {
    number: "Lab 1",
    title: "Introduction to the Digital Logic Lab",
    topics:
      "Lab safety, electrical basics, lab equipment, resistors, LEDs, breadboards, and WaveForms.",
  },
  {
    number: "Lab 2",
    title: "Schematics and Basic Logic Gates",
    topics:
      "NOT, AND, and OR gates, IC pin layouts, truth tables, Analog Discovery, and Static I/O.",
  },
  {
    number: "Lab 3",
    title: "Digital Logic",
    topics:
      "Building a multi-gate circuit, tracing signals, testing input combinations, and recording output F.",
  },
  {
    number: "Lab 4",
    title: "DeMorgan’s Theorem",
    topics:
      "Comparing equivalent Boolean expressions, building circuits, and verifying them with truth tables.",
  },
  {
    number: "Lab 5",
    title: "Boolean Algebra",
    topics:
      "Boolean identities, simplifying expressions, equivalent circuits, and experimental verification.",
  },
];

const exampleQuestions = [
  {
    lab: "Lab 1",
    question:
      "How should I connect an LED and resistor safely on a breadboard?",
  },
  {
    lab: "Lab 2",
    question:
      "Both inputs of my 74xx08 AND gate are 1, but the output remains 0. What should I check?",
  },
  {
    lab: "Lab 3",
    question:
      "Help me trace output F when A=1, B=0, C=1, and D=0.",
  },
  {
    lab: "Lab 4",
    question:
      "Explain DeMorgan’s Theorem using a simple truth-table example.",
  },
  {
    lab: "Lab 5",
    question:
      "Show me how to simplify a Boolean expression one step at a time.",
  },
];

const troubleshootingItems = [
  "Make sure Pin 14 of each 74-series IC is connected to 5V.",
  "Make sure Pin 7 of each 74-series IC is connected to ground.",
  "Check that the IC is facing the correct direction.",
  "Confirm that the Analog Discovery Master Enable is turned on.",
  "Check that the positive power supply is set to the required voltage.",
  "Verify that the correct DIO pins are configured as switches or LEDs.",
  "Check that your wires are in the correct breadboard rows.",
  "Make sure the LED is facing the correct direction.",
  "Check for loose jumper wires or disconnected ground wires.",
  "Compare every IC pin number with the lab schematic.",
];

export default function Guide({ onGoToChat, onUseQuestion }: GuideProps) {
  return (
    <main className="guide-page">
      <section className="guide-hero">
        <div>
          <p className="guide-label">Student Guide</p>

          <h2>How to use the Digital Logic AI Tutor</h2>

          <p>
            Use this guide to learn what the chatbot supports, how to ask
            useful questions, and what to check when your circuit does not
            behave as expected.
          </p>
        </div>

        <button
          type="button"
          className="guide-chat-button"
          onClick={onGoToChat}
        >
          Open Chat
        </button>
      </section>

      <section className="guide-section">
        <h3>Quick Start</h3>

        <ol className="quick-start-list">
          <li>Identify the lab you are completing.</li>

          <li>
            Explain the concept, circuit, truth table, or problem you need
            help with.
          </li>

          <li>
            Include relevant input values, output values, IC numbers, or
            pin numbers.
          </li>

          <li>
            Describe what you expected to happen and what actually happened.
          </li>

          <li>
            Ask for an explanation, hint, example, or troubleshooting steps.
          </li>
        </ol>
      </section>

      <section className="guide-section">
        <h3>Supported Labs</h3>

        <div className="guide-card-grid">
          {supportedLabs.map((lab) => (
            <article className="guide-card" key={lab.number}>
              <p className="guide-card-label">{lab.number}</p>

              <h4>{lab.title}</h4>

              <p>{lab.topics}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="guide-section">
        <h3>Example Questions</h3>

        <div className="example-question-list">
  {exampleQuestions.map((example) => (
    <button
      type="button"
      className="example-question-button"
      key={`${example.lab}-${example.question}`}
      onClick={() => onUseQuestion(example.question)}
    >
      <span className="example-question-lab">
        {example.lab}
      </span>

      <span className="example-question-text">
        “{example.question}”
      </span>

      <span className="example-question-action">
        Use this question →
      </span>
    </button>
  ))}
</div>
      </section>

      <section className="guide-section">
        <h3>How to Ask a Better Question</h3>

        <div className="question-comparison">
          <article className="question-example">
            <p className="question-heading">Too vague</p>

            <blockquote>“My circuit does not work.”</blockquote>

            <p>
              This does not tell the chatbot which lab, IC, pins, inputs, or
              outputs are involved.
            </p>
          </article>

          <article className="question-example">
            <p className="question-heading">Better question</p>

            <blockquote>
              “I am completing Lab 2 with a 74xx08 AND gate. Pin 14 is
              connected to 5V and Pin 7 is connected to ground. Both inputs
              are 1, but the output remains 0. What should I check?”
            </blockquote>

            <p>
              This gives the chatbot enough information to provide specific
              troubleshooting steps.
            </p>
          </article>
        </div>
      </section>

      <section className="guide-section">
        <h3>What the Chatbot Can and Cannot Do</h3>

        <div className="guide-two-column">
          <article className="guide-card">
            <h4>The chatbot can</h4>

            <ul>
              <li>Explain concepts from Labs 1–5.</li>
              <li>Explain truth tables and Boolean expressions.</li>
              <li>Help trace logic-gate inputs and outputs.</li>
              <li>Explain breadboard and IC connections.</li>
              <li>Provide troubleshooting steps.</li>
              <li>Give hints and step-by-step explanations.</li>
              <li>Help students understand lab procedures.</li>
            </ul>
          </article>

          <article className="guide-card">
            <h4>The chatbot cannot</h4>

            <ul>
              <li>Physically inspect a student’s circuit.</li>
              <li>Know whether a component is damaged.</li>
              <li>Confirm a real circuit works without test results.</li>
              <li>Take required measurements for the student.</li>
              <li>Replace required laboratory work.</li>
              <li>Guarantee that every AI response is error-free.</li>
            </ul>
          </article>
        </div>
      </section>

      <section className="guide-section">
        <h3>Troubleshooting Checklist</h3>

        <div className="troubleshooting-list">
          {troubleshootingItems.map((item) => (
            <label className="troubleshooting-item" key={item}>
              <input type="checkbox" />
              <span>{item}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="guide-reminder">
        <h3>Important Reminder</h3>

        <p>
          Always turn off or disable power before changing circuit
          connections. Ask the instructor or teaching assistant to inspect
          the circuit when required by the lab procedure.
        </p>
      </section>
    </main>
  );
}
