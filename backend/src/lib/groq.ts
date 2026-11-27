/**
 * Groq chat-completions client. Groq exposes an OpenAI-compatible API, so the
 * same message/tool schema is used throughout the agent module.
 *
 * Required env: GROQ_API_KEY (backend/.env or backend/src/.env)
 * Optional env: GROQ_MODEL (default: llama-3.3-70b-versatile),
 *               GROQ_BASE_URL (default: https://api.groq.com/openai/v1)
 */
import { HttpError } from "./errors";

export const GROQ_API_KEY = process.env.GROQ_API_KEY ?? "";
export const GROQ_MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";
const GROQ_BASE_URL =
  process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1";

export function assertAgentConfigured() {
  if (!GROQ_API_KEY) {
    throw new HttpError(
      503,
      "The AI assistant is not configured. Set GROQ_API_KEY in backend/.env and restart the server.",
    );
  }
}

export type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: {
    id: string;
    type: "function";
    function: { name: string; arguments: string };
  }[];
  tool_call_id?: string;
};

export type ChatCompletion = {
  message: ChatMessage;
  finishReason: string;
  usage: { totalTokens: number } | null;
};

export async function groqChatCompletion(
  messages: ChatMessage[],
  tools: unknown[],
): Promise<ChatCompletion> {
  assertAgentConfigured();

  const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      tools,
      temperature: 0.3,
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    let message = `Groq request failed with status ${response.status}`;
    try {
      const payload = JSON.parse(text) as { error?: { message?: string } };
      if (payload.error?.message) message = payload.error.message;
    } catch {
      // keep the generic message
    }
    throw new HttpError(response.status === 401 ? 502 : 502, message);
  }

  const payload = (await response.json()) as {
    choices: {
      message: ChatMessage;
      finish_reason: string;
    }[];
    usage: { total_tokens: number } | null;
  };

  const choice = payload.choices[0];
  if (!choice) {
    throw new HttpError(502, "Groq returned no completion choices");
  }

  return {
    message: choice.message,
    finishReason: choice.finish_reason,
    usage: payload.usage
      ? { totalTokens: payload.usage.total_tokens }
      : null,
  };
}
