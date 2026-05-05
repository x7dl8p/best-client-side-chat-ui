import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText } from "ai";

async function main() {
  const google = createGoogleGenerativeAI({
    apiKey: "AIzaSyD_UtWavd7ZZp0mhq4JXRiPmsvMu2OQevU"
  });

  try {
    const result = await streamText({
      model: google("gemini-2.0-flash-exp"), // NOTE: WITHOUT 'models/'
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
