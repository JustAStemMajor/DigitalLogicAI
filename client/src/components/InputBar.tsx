interface InputBarProps {
  input: string;
  setInput: (value: string) => void;
  sendMessage: () => void;
}

export default function InputBar({
  input,
  setInput,
  sendMessage,
}: InputBarProps) {
  return (
    <div className="input-area">
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask a Digital Logic question..."
      />

      <button onClick={sendMessage}>
        Send
      </button>
    </div>
  );
}
