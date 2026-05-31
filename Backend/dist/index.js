"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ws_1 = require("ws");
const app = (0, express_1.default)();
const httpServer = app.listen(8080, () => {
    console.log("WebSocket server running on port 8080");
});
const wss = new ws_1.WebSocketServer({ server: httpServer });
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
            if (client.readyState === ws_1.WebSocket.OPEN) {
                console.log("server sending:", received);
                client.send(data, { binary: isBinary });
            }
        });
    });
    const welcomeMessage = "Hello! Message From Server!!";
    console.log("server sent:", welcomeMessage);
    socket.send(welcomeMessage);
});
