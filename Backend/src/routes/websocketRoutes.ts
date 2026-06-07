import { Router, Request, Response } from "express";
import { WebSocketServer, WebSocket } from "ws";

export default function createWebsocketRoutes(wss: WebSocketServer) {
  const router = Router();

  router.get("/status", (req: Request, res: Response) => {
    res.json({
      message: "WebSocket status",
      clients: wss.clients.size,
      readyState: WebSocket.OPEN
    });
  });

  router.post("/broadcast", (req: Request, res: Response) => {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }

    let sent = 0;
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
        sent += 1;
      }
    });

    res.json({
      message: "Broadcast sent",
      payload: message,
      clientsSent: sent
    });
  });

  return router;
}
