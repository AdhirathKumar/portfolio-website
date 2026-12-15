import { BASE_URL, USE_MOCK } from "./config";
import { getMockReply } from "../mocks/chat";

/**
 * Send a message to the chatbot and stream the response.
 * @param {string|null} stateToken - cryptographically signed HMAC conversation token
 * @param {string} userMessage - the new user message
 * @param {function(string): void} onChunk - callback triggered on each visible text chunk update
 * @param {function(string): void} onToken - callback triggered when the new state token is received
 * @returns {Promise<void>}
 */
export async function sendMessageStream(stateToken, userMessage, onChunk, onToken) {
  if (USE_MOCK) {
    const reply = getMockReply(userMessage);
    const words = reply.split(" ");
    let currentText = "";
    for (let i = 0; i < words.length; i++) {
      currentText += (i === 0 ? "" : " ") + words[i];
      onChunk(currentText);
      await new Promise((r) => setTimeout(r, 30 + Math.random() * 20));
    }
    if (onToken) onToken(null);
    return;
  }

  const res = await fetch(`${BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: userMessage,
      state_token: stateToken || null,
    }),
  });

  if (!res.ok) throw new Error("Chat request failed");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let rawAccumulated = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    rawAccumulated += chunk;

    // Check if the stream contains the signed state token trailer
    const tokenIndex = rawAccumulated.indexOf("__STATE_TOKEN__:");
    if (tokenIndex !== -1) {
      const visibleText = rawAccumulated.slice(0, tokenIndex).replace(/\n+$/, "");
      const token = rawAccumulated.slice(tokenIndex + "__STATE_TOKEN__:".length).trim();
      onChunk(visibleText);
      if (token && onToken) {
        onToken(token);
      }
    } else {
      onChunk(rawAccumulated);
    }
  }
}
