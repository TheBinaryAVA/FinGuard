import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import { env } from "../config/env.js";

type CoachMetrics = {
  netMinor: number;
  incomeMinor: number;
  expenseMinor: number;
  categoryCount: number;
  transactionCount: number;
};

const systemPrompt = [
  "You are a cautious personal-finance educator.",
  "Use only the aggregate metrics provided. Never ask for or infer PII.",
  "Do not give personalized investment, tax, or legal advice.",
  "Return concise, practical observations and a clear next step."
].join(" ");

export async function streamCoach(
  prompt: string,
  metrics: CoachMetrics,
  onChunk: (text: string) => void
): Promise<void> {
  const context = `${systemPrompt}\nAggregate metrics: ${JSON.stringify(metrics)}\nUser request: ${prompt}`;
  try {
    if (env.AI_PROVIDER === "gemini" && env.GEMINI_API_KEY) {
      await streamGemini(context, onChunk);
      return;
    }
    if (env.AI_PROVIDER === "openai" && env.OPENAI_API_KEY) {
      await streamOpenAI(context, onChunk);
      return;
    }
    await streamOllama(context, onChunk);
  } catch {
    await streamOllama(context, onChunk);
  }
}

async function streamGemini(prompt: string, onChunk: (text: string) => void): Promise<void> {
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  const response = await ai.models.generateContentStream({
    model: "gemini-2.5-flash",
    contents: prompt
  });
  for await (const chunk of response) {
    if (chunk.text) onChunk(chunk.text);
  }
}

async function streamOpenAI(prompt: string, onChunk: (text: string) => void): Promise<void> {
  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    stream: true,
    messages: [{ role: "user", content: prompt }]
  });
  for await (const chunk of response) {
    const text = chunk.choices[0]?.delta?.content;
    if (text) onChunk(text);
  }
}

async function streamOllama(prompt: string, onChunk: (text: string) => void): Promise<void> {
  const response = await fetch(`${env.OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3.2",
      stream: true,
      messages: [{ role: "user", content: prompt }]
    })
  });
  if (!response.ok || !response.body) throw new Error("Ollama unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const parsed = JSON.parse(line) as { message?: { content?: string } };
      if (parsed.message?.content) onChunk(parsed.message.content);
    }
  }
}
