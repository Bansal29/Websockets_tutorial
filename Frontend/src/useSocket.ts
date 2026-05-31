import { useEffect, useRef, useState } from "react";

type UseSocketResult = {
  connected: boolean;
  lastSent: string;
  lastReceived: string;
  error: string | null;
  sendMessage: (message: string) => void;
};

const SERVER_URL = "ws://localhost:8080";

export default function useSocket(url: string = SERVER_URL): UseSocketResult {
  const socketRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [lastSent, setLastSent] = useState("");
  const [lastReceived, setLastReceived] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.onopen = () => {
      setConnected(true);
      const welcome = "Hello Server!";
      setLastSent(welcome);
      socket.send(welcome);
    };

    socket.onmessage = (event) => {
      setLastReceived(event.data.toString());
    };

    socket.onclose = () => {
      setConnected(false);
    };

    socket.onerror = () => {
      setError("WebSocket error. Check server status.");
    };

    return () => {
      socket.close();
    };
  }, [url]);

  const sendMessage = (message: string) => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      setError("Socket is not connected.");
      return;
    }

    socketRef.current.send(message);
    setLastSent(message);
    setError(null);
  };

  return {
    connected,
    lastSent,
    lastReceived,
    error,
    sendMessage,
  };
}
