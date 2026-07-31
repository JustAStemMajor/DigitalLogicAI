import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import { readFile } from "node:fs/promises";

// ======================================================
// SERVER SETTINGS
// ======================================================

const PORT = Number(process.env.PORT) || 3001;

const MODEL =
  process.env.GEMINI_MODEL || "gemini-3.6-flash";

const REQUEST_TIMEOUT_MS = 45_000;

if (!process.env.GEMINI_API_KEY) {
  console.error(
    "ERROR: GEMINI_API_KEY was not found in server/.env."
  );

  process.exit(1);
}

// ======================================================
// LOAD LABS 1-5
// ======================================================

const LAB_FILE = new URL(
  "./extracted/labs-1-5.txt",
  import.meta.url
);

let labText = "";

try {
  labText = await readFile(LAB_FILE, "utf8");

  console.log(
    `Loaded Digital Logic Labs 1-5: ${labText.length} characters.`
  );
} catch (error) {
  console.error(
    "Could not read server/extracted/labs-1-5.txt."
  );

  console.error(
    "Make sure extracted/labs-1-5.txt exists."
  );

  process.exit(1);
}

// ======================================================
// SPLIT MANUAL INTO LABS
// ======================================================

function splitManualIntoLabs(text) {
  const labHeaderPattern =
    /^Lab\s+([1-5])\.\s+.+$/gim;

  const matches = [
    ...text.matchAll(labHeaderPattern),
  ];

  if (matches.length === 0) {
    console.error(
      "No Lab 1-5 headings were found."
    );

    process.exit(1);
  }

  return matches.map((match, index) => {
    const start = match.index ?? 0;
    const nextMatch = matches[index + 1];

    const end =
      nextMatch?.index ?? text.length;

    return {
      labNumber: Number(match[1]),
      title: match[0].trim(),
      text: text.slice(start, end).trim(),
    };
  });
}

const labSections =
  splitManualIntoLabs(labText);

console.log(
  `Detected ${labSections.length} lab sections.`
);

for (const section of labSections) {
  console.log(
    `Lab ${section.labNumber}: ${section.text.length} characters`
  );
}

// ======================================================
// CREATE SEARCHABLE CHUNKS
// ======================================================

function createChunks(
  text,
  maximumLength = 2400
) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const chunks = [];
  let currentChunk = "";

  for (const line of lines) {
    const possibleChunk = currentChunk
      ? `${currentChunk}\n${line}`
      : line;

    if (possibleChunk.length > maximumLength) {
      if (currentChunk) {
        chunks.push(currentChunk);
      }

      currentChunk = line;
    } else {
      currentChunk = possibleChunk;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

const labChunks = labSections.flatMap(
  (section) =>
    createChunks(section.text).map(
      (chunk) => ({
        labNumber: section.labNumber,
        chunk,
      })
    )
);

console.log(
  `Created ${labChunks.length} searchable lab sections.`
);

// ======================================================
// SEARCH HELPERS
// ======================================================

const ignoredWords = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "can",
  "do",
  "does",
  "for",
  "from",
  "how",
  "i",
  "in",
  "is",
  "it",
  "me",
  "my",
  "of",
  "on",
  "please",
  "the",
  "this",
  "to",
  "was",
  "what",
  "when",
  "where",
  "why",
  "with",
  "you",
]);

function getSearchWords(question) {
  const words =
    question
      .toLowerCase()
      .match(/[a-z0-9]+/g) || [];

  return words.filter(
    (word) =>
      word.length > 1 &&
      !ignoredWords.has(word)
  );
}

function detectSelectedLab(message) {
  const selectedMatch = message.match(
    /student selected\s+lab\s*([1-5])/i
  );

  if (selectedMatch) {
    return Number(selectedMatch[1]);
  }

  const normalMatch = message.match(
    /\blab\s*([1-5])\b/i
  );

  if (normalMatch) {
    return Number(normalMatch[1]);
  }

  return null;
}

function extractStudentQuestion(message) {
  const match = message.match(
    /Student question:\s*([\s\S]+)$/i
  );

  if (match?.[1]) {
    return match[1].trim();
  }

  return message.trim();
}

function rankChunks(
  question,
  chunks,
  amount = 8
) {
  const searchWords =
    getSearchWords(question);

  const ranked = chunks.map(
    (item, index) => {
      const lowerChunk =
        item.chunk.toLowerCase();

      let score = 0;

      for (const word of searchWords) {
        if (lowerChunk.includes(word)) {
          score += 2;
        }

        const matches =
          lowerChunk.match(
            new RegExp(
              `\\b${word}\\b`,
              "g"
            )
          ) || [];

        score += matches.length;
      }

      return {
        ...item,
        index,
        score,
      };
    }
  );

  ranked.sort(
    (first, second) =>
      second.score - first.score
  );

  const matchingChunks = ranked
    .filter((item) => item.score > 0)
    .slice(0, amount);

  if (matchingChunks.length > 0) {
    return matchingChunks.map(
      (item) => item.chunk
    );
  }

  return chunks
    .slice(0, amount)
    .map((item) => item.chunk);
}

function findRelevantSections(message) {
  const selectedLab =
    detectSelectedLab(message);

  const studentQuestion =
    extractStudentQuestion(message);

  if (selectedLab) {
    const selectedChunks =
      labChunks.filter(
        (item) =>
          item.labNumber === selectedLab
      );

    return {
      selectedLab,
      studentQuestion,
      sections: rankChunks(
        studentQuestion,
        selectedChunks,
        8
      ),
    };
  }

  return {
    selectedLab: null,
    studentQuestion,
    sections: rankChunks(
      studentQuestion,
      labChunks,
      7
    ),
  };
}

// ======================================================
// GEMINI CLIENT
// ======================================================

const gemini = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,

  baseURL:
    "https://generativelanguage.googleapis.com/v1beta/openai/",

  timeout: REQUEST_TIMEOUT_MS,

  // We control temporary retries ourselves.
  maxRetries: 0,
});

// ======================================================
// TEMPORARY ERROR RETRY
// ======================================================

function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function shouldRetry(error) {
  const status = Number(error?.status);

  const code =
    error?.code ??
    error?.cause?.code;

  const name =
    error?.name ?? "";

  // Do not retry 429. Repeating requests will not
  // fix an exhausted quota.
  if (status === 429) {
    return false;
  }

  if (
    status === 408 ||
    status === 409 ||
    status >= 500
  ) {
    return true;
  }

  if (
    code === "ENOTFOUND" ||
    code === "ECONNRESET" ||
    code === "ETIMEDOUT"
  ) {
    return true;
  }

  return (
    name === "APIConnectionError" ||
    name === "APIConnectionTimeoutError"
  );
}

async function createGeminiCompletion(
  options
) {
  const maximumAttempts = 2;
  let lastError;

  for (
    let attempt = 1;
    attempt <= maximumAttempts;
    attempt += 1
  ) {
    try {
      return await gemini.chat.completions.create(
        options
      );
    } catch (error) {
      lastError = error;

      if (
        !shouldRetry(error) ||
        attempt === maximumAttempts
      ) {
        throw error;
      }

      const delay =
        1500 * attempt;

      console.log(
        `Temporary connection problem. Retrying in ${delay} ms...`
      );

      await wait(delay);
    }
  }

  throw lastError;
}

// ======================================================
// SIMPLE RESPONSE CACHE
// ======================================================

const answerCache = new Map();

const CACHE_DURATION_MS =
  60 * 60 * 1000;

const MAX_CACHE_ENTRIES = 100;

function createCacheKey(
  selectedLab,
  question
) {
  const normalizedQuestion =
    question
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

  return `${
    selectedLab ?? "automatic"
  }::${normalizedQuestion}`;
}

function getCachedAnswer(key) {
  const saved = answerCache.get(key);

  if (!saved) {
    return null;
  }

  const age =
    Date.now() - saved.createdAt;

  if (age > CACHE_DURATION_MS) {
    answerCache.delete(key);
    return null;
  }

  return saved.answer;
}

function saveCachedAnswer(key, answer) {
  if (
    answerCache.size >=
    MAX_CACHE_ENTRIES
  ) {
    const firstKey =
      answerCache.keys().next().value;

    if (firstKey) {
      answerCache.delete(firstKey);
    }
  }

  answerCache.set(key, {
    answer,
    createdAt: Date.now(),
  });
}

// ======================================================
// EXPRESS SERVER
// ======================================================

const app = express();

/*
  This allows the local React/Vite website to contact
  the backend even if Vite changes between ports
  5173, 5174, or another local port.
*/
app.use(cors());

app.use(
  express.json({
    limit: "1mb",
  })
);

// ======================================================
// HEALTH CHECK
// ======================================================

app.get(
  "/api/health",
  (request, response) => {
    response.json({
      status: "ok",

      message:
        "Digital Logic AI Labs 1-5 assistant is running.",

      provider: "Gemini",
      model: MODEL,

      labsDetected:
        labSections.length,

      sectionsLoaded:
        labChunks.length,

      cachedAnswers:
        answerCache.size,
    });
  }
);

// ======================================================
// CHAT ROUTE
// ======================================================

app.post(
  "/api/chat",
  async (request, response) => {
    try {
      const message =
        typeof request.body.message ===
        "string"
          ? request.body.message.trim()
          : "";

      const history =
        Array.isArray(
          request.body.history
        )
          ? request.body.history
          : [];

      if (!message) {
        return response
          .status(400)
          .json({
            error:
              "A student question is required.",
          });
      }

      const searchResult =
        findRelevantSections(message);

      const {
        selectedLab,
        studentQuestion,
        sections,
      } = searchResult;

      const cacheKey =
        createCacheKey(
          selectedLab,
          studentQuestion
        );

      const cachedAnswer =
        getCachedAnswer(cacheKey);

      if (cachedAnswer) {
        console.log("");
        console.log(
          "Returned a cached answer."
        );

        console.log(
          `Lab: ${
            selectedLab ??
            "automatic search"
          }`
        );

        console.log(
          `Question: ${studentQuestion}`
        );

        return response.json({
          answer: cachedAnswer,
          selectedLab,
          finishReason: "cache",
          cached: true,
        });
      }

      const approvedContext =
        sections.join(
          "\n\n--- LAB SECTION ---\n\n"
        );

      const labInstruction =
        selectedLab
          ? `The student selected Lab ${selectedLab}. Use only Lab ${selectedLab}.`
          : "No lab was selected. Determine the relevant lab from the question and context.";

      console.log("");

      console.log(
        selectedLab
          ? `Question routed directly to Lab ${selectedLab}.`
          : "Question routed using automatic search."
      );

      console.log(
        `Question: ${studentQuestion}`
      );

      const recentConversation =
        history
          .slice(-6)
          .map((item) => {
            const role =
              item.role ===
                "assistant" ||
              item.sender === "bot"
                ? "assistant"
                : "user";

            const content =
              String(
                item.content ??
                  item.text ??
                  ""
              )
                .slice(0, 1500)
                .trim();

            return {
              role,
              content,
            };
          })
          .filter(
            (item) => item.content
          );

      const systemInstructions = `
You are the ECEL 212 Digital Logic Lab Assistant.

CURRENT LAB:

${labInstruction}

RULES:

1. Only answer questions related to ECEL 212 Digital Logic Labs 1 through 5.
2. Use only the approved lab-manual context supplied below.
3. If the question is unrelated, respond exactly:
"I'm only designed to assist with ECEL 212 Digital Logic Labs 1 through 5."
4. Explain concepts using friendly, simple, step-by-step language.
5. Help students understand concepts and troubleshoot problems.
6. Do not pretend to inspect a physical circuit or image that you have not received.
7. Do not claim a circuit is definitely correct without enough evidence.
8. When troubleshooting, check power, ground, chip orientation, pin numbers, WaveForms settings, inputs, and outputs.
9. Explain why truth-table outputs occur.
10. Mention the instructor or TA when physical verification or safety approval is needed.
11. Keep normal answers under 450 words unless more detail is needed.
12. Never invent lab instructions, pin numbers, settings, or circuit results.
13. Complete the answer in one response whenever possible.
14. Never stop in the middle of a sentence or table.
15. If a lab was selected, do not include information from another lab.
16. When asked for truth tables, provide all required rows.
17. Use Markdown headings, lists, and tables when useful.
18. Before ending, make sure every requested item was addressed.

APPROVED LAB-MANUAL CONTEXT:

${approvedContext}
`;

      const geminiResponse =
        await createGeminiCompletion({
          model: MODEL,

          reasoning_effort: "low",

          messages: [
            {
              role: "system",
              content:
                systemInstructions,
            },

            ...recentConversation,

            {
              role: "user",
              content:
                studentQuestion,
            },
          ],

          max_tokens: 2500,
        });

      const firstChoice =
        geminiResponse.choices[0];

      const finishReason =
        firstChoice?.finish_reason ??
        "unknown";

      console.log(
        `Gemini finish reason: ${finishReason}`
      );

      const returnedContent =
        firstChoice?.message?.content;

      const answer =
        typeof returnedContent ===
          "string" &&
        returnedContent.trim()
          ? returnedContent.trim()
          : "I couldn't create an answer. Please try asking the question another way.";

      if (
        answer &&
        finishReason !== "length"
      ) {
        saveCachedAnswer(
          cacheKey,
          answer
        );
      }

      return response.json({
        answer,
        selectedLab,
        finishReason,
        cached: false,
      });
    } catch (error) {
      console.error(
        "========== GEMINI ERROR =========="
      );

      console.error(error);
      console.error(
        error?.message
      );

      console.error(
        "=================================="
      );

      const status =
        Number(error?.status) || 500;

      const code =
        error?.code ??
        error?.cause?.code;

      const name =
        error?.name ?? "";

      let errorMessage =
        "The chatbot server could not create an answer.";

      if (
        status === 401 ||
        status === 403
      ) {
        errorMessage =
          "The Gemini API key was rejected. Check server/.env.";
      } else if (status === 429) {
        errorMessage =
          "The Gemini request or quota limit was reached. Wait before trying again.";
      } else if (status === 404) {
        errorMessage =
          "The Gemini model was not found. Check GEMINI_MODEL in server/.env.";
      } else if (
        code === "ENOTFOUND"
      ) {
        errorMessage =
          "The backend could not find Google's Gemini server. Check the internet connection and DNS.";
      } else if (
        name ===
          "APIConnectionTimeoutError" ||
        code === "ETIMEDOUT"
      ) {
        errorMessage =
          "The Gemini request timed out. Wait briefly and try again.";
      } else if (
        name ===
          "APIConnectionError" ||
        code === "ECONNRESET"
      ) {
        errorMessage =
          "The backend temporarily lost its connection to Gemini.";
      } else if (status >= 500) {
        errorMessage =
          "Gemini is temporarily unavailable. Wait briefly and try again.";
      }

      return response
        .status(status)
        .json({
          error: errorMessage,
        });
    }
  }
);

// ======================================================
// START SERVER
// ======================================================

app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log("");

    console.log(
      `Digital Logic AI server running at http://localhost:${PORT}`
    );

    console.log(
      "AI provider: Gemini"
    );

    console.log(
      `Model: ${MODEL}`
    );

    console.log(
      `Health check: http://localhost:${PORT}/api/health`
    );
  }
);
