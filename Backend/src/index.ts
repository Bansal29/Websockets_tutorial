import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import createApiRoutes from "./routes";
import { connectRedis } from "./redisClient";

const app = express();
app.use(express.json());

const server = createServer(app);
const wss = new WebSocketServer({ server });

app.use("/api", createApiRoutes(wss));

wss.on("connection", function connection(socket) {
  socket.on("error", console.error);

  socket.on("message", function message(data, isBinary) {
    const binarySize = Array.isArray(data)
      ? data.reduce((sum, chunk) => sum + chunk.byteLength, 0)
      : data.byteLength;

    const received = isBinary
      ? `<binary ${binarySize} bytes>`
      : data.toString();
    console.log("server received:", received);

    // broadcasting message to all clients connected to the server
    wss.clients.forEach(function each(client) {
      if (client.readyState === WebSocket.OPEN) {
        console.log("server sending:", received);
        client.send(data, { binary: isBinary });
      }
    });
  });

  const welcomeMessage = "Hello! Message From Server!!";
  console.log("server sent:", welcomeMessage);
  socket.send(welcomeMessage);
});

async function startServer() {
  try {
    await connectRedis();
    server.listen(8080, () => {
      console.log("HTTP + WebSocket server running on port 8080");
    });
  } catch (error) {
    console.error("Failed to connect to Redis", error);
  }
}

startServer();
