"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = createWebsocketRoutes;
const express_1 = require("express");
const ws_1 = require("ws");
function createWebsocketRoutes(wss) {
    const router = (0, express_1.Router)();
    router.get("/status", (req, res) => {
        res.json({
            message: "WebSocket status",
            clients: wss.clients.size,
            readyState: ws_1.WebSocket.OPEN
        });
    });
    router.post("/broadcast", (req, res) => {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: "message is required" });
        }
        let sent = 0;
        wss.clients.forEach((client) => {
            if (client.readyState === ws_1.WebSocket.OPEN) {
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
