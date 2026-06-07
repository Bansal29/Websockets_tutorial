"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const ws_1 = require("ws");
const routes_1 = __importDefault(require("./routes"));
const redisClient_1 = require("./redisClient");
const app = (0, express_1.default)();
app.use(express_1.default.json());
const server = (0, http_1.createServer)(app);
const wss = new ws_1.WebSocketServer({ server });
app.use("/api", (0, routes_1.default)(wss));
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
function startServer() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield (0, redisClient_1.connectRedis)();
            server.listen(8080, () => {
                console.log("HTTP + WebSocket server running on port 8080");
            });
        }
        catch (error) {
            console.error("Failed to connect to Redis", error);
        }
    });
}
startServer();
