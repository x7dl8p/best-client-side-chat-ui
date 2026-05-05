import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText } from "ai";

async function main() {
  const google = createGoogleGenerativeAI({
    apiKey: "AIzaSyD_UtWavd7ZZp0mhq4JXRiPmsvMu2OQevU"
  });

  try {
    const result = await streamText({
      model: google("gemma-4-26b-a4b-it"),
      messages: [{ role: "user", content: "Hello" }]
    });

    for await (const chunk of result.textStream) {
      process.stdout.write(chunk);
    }
  } catch (err) {
    console.error("\nError:", err);
  }
}

main();
