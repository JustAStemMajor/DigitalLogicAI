type ChatHistoryItem = {
  sender?: "bot" | "user";
  text?: string;
  role?: "assistant" | "user";
  content?: string;
};

type ChatResponse = {
  answer?: string;
  error?: string;
};

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:3001";

export async function sendChatMessage(
  message: string,
  history: ChatHistoryItem[]
): Promise<string> {
  let response: Response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/chat`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          message,
          history,
        }),
      }
    );
  } catch {
    throw new Error(
      "The website could not reach the backend server at http://localhost:3001. Make sure node server.js is running in the server folder."
    );
  }

  let data: ChatResponse;

  try {
    data = (await response.json()) as ChatResponse;
  } catch {
    throw new Error(
      "The backend returned an unreadable response."
    );
  }

  if (!response.ok) {
    throw new Error(
      data.error ||
        `The backend returned error ${response.status}.`
    );
  }

  if (!data.answer) {
    throw new Error(
      "The backend did not return an answer."
    );
  }

  return data.answer;
}
