import type { FormEvent } from "react";
import { useState } from "react";
import useSocket from "./useSocket";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const { connected, lastSent, lastReceived, error, sendMessage } = useSocket();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;

    sendMessage(trimmed);
    setMessage("");
  };

  return (
    <div className="app-shell">
      <h1>WebSocket client</h1>
      <p className="status">
        Status: {connected ? "Connected" : "Disconnected"}
      </p>

      <form className="send-form" onSubmit={handleSubmit}>
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Type a message to send"
          aria-label="Message to server"
        />
        <button type="submit" disabled={!connected || !message.trim()}>
          Send
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      <div className="message-grid">
        <section className="message-box">
          <h2>Client sent</h2>
          <pre>{lastSent || "No message sent yet."}</pre>
        </section>

        <section className="message-box">
          <h2>Server replied</h2>
          <pre>{lastReceived || "No message received yet."}</pre>
        </section>
      </div>
    </div>
  );
}

export default App;
