import { Router } from "express";
import { WebSocketServer } from "ws";
import redisRouter from "./redisRoutes";
import createWebsocketRoutes from "./websocketRoutes";

export default function createApiRoutes(wss: WebSocketServer) {
  const router = Router();

  router.get("/health", (_, res) => {
    res.json({ status: "ok" });
  });

  router.use("/redis", redisRouter);
  router.use("/websocket", createWebsocketRoutes(wss));

  return router;
}
