import { client, connectRedis } from "./redisClient";

async function processSubmission(submission: string) {
  const { problemId, code, language } = JSON.parse(submission);

  console.log(`Processing submission for problemId ${problemId}...`);
  console.log(`Code: ${code}`);
  console.log(`Language: ${language}`);

  await new Promise((resolve) => setTimeout(resolve, 1000));
  console.log(`Finished processing submission for problemId ${problemId}.`);

  await client.publish(
    "problem_done",
    JSON.stringify({ problemId, status: "TLE" }),
  );
  console.log(`Published completion event for problemId ${problemId}.`);
}

async function startWorker() {
  try {
    await connectRedis();
    console.log("Pub/Sub worker connected to Redis.");

    while (true) {
      try {
        const result = await client.brPop("problems", 0);
        if (result?.element) {
          await processSubmission(result.element);
        }
      } catch (error) {
        console.error("Error processing submission:", error);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  } catch (error) {
    console.error("Failed to connect to Redis", error);
  }
}

startWorker();
