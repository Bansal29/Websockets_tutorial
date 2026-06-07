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
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const redisClient_1 = require("../redisClient");
const router = (0, express_1.Router)();
router.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const queueLength = yield redisClient_1.client.lLen("problems");
        res.json({
            message: "Redis playground root",
            routes: [
                "/queue/enqueue",
                "/queue/dequeue",
                "/pubsub/publish",
                "/pubsub/subscribe",
                "/normal/info"
            ],
            queueLength
        });
    }
    catch (error) {
        res.status(500).json({ error: "Failed to fetch Redis info", details: String(error) });
    }
}));
router.post("/queue/enqueue", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { problemId, code, language } = req.body;
    if (!problemId || !code || !language) {
        return res.status(400).json({
            error: "problemId, code, and language are required"
        });
    }
    try {
        yield redisClient_1.client.lPush("problems", JSON.stringify({ problemId, code, language }));
        res.status(200).json({
            message: "Submission received and stored in queue.",
            submission: { problemId, language }
        });
    }
    catch (error) {
        console.error("Redis queue enqueue error:", error);
        res.status(500).json({ error: "Failed to enqueue submission" });
    }
}));
router.post("/queue/dequeue", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield redisClient_1.client.rPop("problems");
        res.json({
            message: "Dequeued one submission from the queue.",
            item: result
        });
    }
    catch (error) {
        console.error("Redis queue dequeue error:", error);
        res.status(500).json({ error: "Failed to dequeue submission" });
    }
}));
router.post("/pubsub/publish", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { channel, message } = req.body;
    if (!channel || !message) {
        return res.status(400).json({
            error: "channel and message are required"
        });
    }
    try {
        const publishedCount = yield redisClient_1.client.publish(channel, JSON.stringify(message));
        res.json({
            message: "Published message to channel.",
            channel,
            publishedCount
        });
    }
    catch (error) {
        console.error("Redis pub/sub publish error:", error);
        res.status(500).json({ error: "Failed to publish message" });
    }
}));
router.get("/pubsub/subscribe", (req, res) => {
    const channel = String(req.query.channel || "default");
    res.json({
        message: "Pub/Sub subscribe endpoint placeholder",
        channel,
        note: "Use a WebSocket, SSE, or separate Redis subscriber client to receive messages from this channel."
    });
});
router.get("/normal/info", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const ping = yield redisClient_1.client.ping();
        res.json({
            message: "Normal Redis endpoint",
            ping
        });
    }
    catch (error) {
        res.status(500).json({ error: "Failed to query Redis", details: String(error) });
    }
}));
exports.default = router;
