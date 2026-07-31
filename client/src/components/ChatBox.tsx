import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";

type Message = {
  sender: "bot" | "user";
  text: string;
};

interface ChatBoxProps {
  messages: Message[];
}

export default function ChatBox({ messages }: ChatBoxProps) {
  const bottomOfChatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomOfChatRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="chatbox">
      {messages.map((message, index) => (
        <div
          key={index}
          className={message.sender === "bot" ? "bot" : "user"}
        >
          {message.sender === "bot" ? (
            <ReactMarkdown>{message.text}</ReactMarkdown>
          ) : (
            message.text
          )}
        </div>
      ))}

      <div ref={bottomOfChatRef} />
    </div>
  );
}
