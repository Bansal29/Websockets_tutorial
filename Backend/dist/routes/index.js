"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = createApiRoutes;
const express_1 = require("express");
const redisRoutes_1 = __importDefault(require("./redisRoutes"));
const websocketRoutes_1 = __importDefault(require("./websocketRoutes"));
function createApiRoutes(wss) {
    const router = (0, express_1.Router)();
    router.get("/health", (_, res) => {
        res.json({ status: "ok" });
    });
    router.use("/redis", redisRoutes_1.default);
    router.use("/websocket", (0, websocketRoutes_1.default)(wss));
    return router;
}
