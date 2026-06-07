import { Router, Request, Response } from "express";
import { client } from "../redisClient";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const queueLength = await client.lLen("problems");

    res.json({
      message: "Redis playground root",
      routes: [
        "/queue/enqueue",
        "/queue/dequeue",
        "/pubsub/publish",
        "/pubsub/subscribe",
        "/normal/info",
      ],
      queueLength,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch Redis info", details: String(error) });
  }
});

router.post("/queue/enqueue", async (req: Request, res: Response) => {
  const { problemId, code, language } = req.body;

  if (!problemId || !code || !language) {
    return res.status(400).json({
      error: "problemId, code, and language are required",
    });
  }

  try {
    await client.lPush(
      "problems",
      JSON.stringify({ problemId, code, language }),
    );
    res.status(200).json({
      message: "Submission received and stored in queue.",
      submission: { problemId, language },
    });
  } catch (error) {
    console.error("Redis queue enqueue error:", error);
    res.status(500).json({ error: "Failed to enqueue submission" });
  }
});

router.post("/queue/dequeue", async (req: Request, res: Response) => {
  try {
    const result = await client.rPop("problems");

    res.json({
      message: "Dequeued one submission from the queue.",
      item: result,
    });
  } catch (error) {
    console.error("Redis queue dequeue error:", error);
    res.status(500).json({ error: "Failed to dequeue submission" });
  }
});

router.post("/pubsub/publish", async (req: Request, res: Response) => {
  const { channel, message } = req.body;

  if (!channel || !message) {
    return res.status(400).json({
      error: "channel and message are required",
    });
  }

  try {
    const publishedCount = await client.publish(
      channel,
      JSON.stringify(message),
    );
    res.json({
      message: "Published message to channel.",
      channel,
      publishedCount,
    });
  } catch (error) {
    console.error("Redis pub/sub publish error:", error);
    res.status(500).json({ error: "Failed to publish message" });
  }
});

router.get("/pubsub/subscribe", (req: Request, res: Response) => {
  const channel = String(req.query.channel || "default");
  res.json({
    message: "Pub/Sub subscribe endpoint placeholder",
    channel,
    note: "Use a WebSocket, SSE, or separate Redis subscriber client to receive messages from this channel.",
  });
});

router.get("/normal/info", async (req: Request, res: Response) => {
  try {
    const ping = await client.ping();
    res.json({
      message: "Normal Redis endpoint",
      ping,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to query Redis", details: String(error) });
  }
});

export default router;
