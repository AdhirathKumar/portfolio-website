import { BASE_URL, USE_MOCK } from "./config";
import { getMockReply } from "../mocks/chat";

const TOKEN_MARKER = "__STATE_TOKEN__:";

/**
 * Send a message to the chatbot and stream the response.
 *
 * `onTrace` receives what the browser can measure about the request, for the hero's trace:
 *   { type: "sent" }                       request started
 *   { type: "model", model }               backend reported which model answered (X-Chat-Model)
 *   { type: "first" }                      first visible text arrived
 *   { type: "done", chars }                stream finished
 *   { type: "verified" }                   a new signed state token arrived
 * Each event also carries `t`, milliseconds since the request started.
 *
 * @param {string|null} stateToken - cryptographically signed HMAC conversation token
 * @param {string} userMessage - the new user message
 * @param {function(string): void} onChunk - called with the full visible text so far
 * @param {function(string|null): void} [onToken] - called when the new state token is received
 * @param {function(object): void} [onTrace] - called with timing events (see above)
 * @returns {Promise<void>}
 */
export async function sendMessageStream(stateToken, userMessage, onChunk, onToken, onTrace) {
  const start = performance.now();
  const trace = (event) => onTrace?.({ ...event, t: Math.round(performance.now() - start) });
  trace({ type: "sent" });

  if (USE_MOCK) {
    const reply = getMockReply(userMessage);
    const words = reply.split(" ");
    let currentText = "";
    await new Promise((r) => setTimeout(r, 380));
    trace({ type: "model", model: "mock (local dev)" });
    for (let i = 0; i < words.length; i++) {
      currentText += (i === 0 ? "" : " ") + words[i];
      if (i === 0) trace({ type: "first" });
      onChunk(currentText);
      await new Promise((r) => setTimeout(r, 30 + Math.random() * 20));
    }
    trace({ type: "done", chars: currentText.length });
    onToken?.(null);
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

  const model = res.headers.get("X-Chat-Model");
  if (model) trace({ type: "model", model });

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let rawAccumulated = "";
  let sawFirst = false;
  let visibleText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    rawAccumulated += decoder.decode(value, { stream: true });

    // The signed state token arrives as a trailer after the visible text
    const tokenIndex = rawAccumulated.indexOf(TOKEN_MARKER);
    if (tokenIndex !== -1) {
      visibleText = rawAccumulated.slice(0, tokenIndex).replace(/\n+$/, "");
      const token = rawAccumulated.slice(tokenIndex + TOKEN_MARKER.length).trim();
      onChunk(visibleText);
      if (token) {
        trace({ type: "verified" });
        onToken?.(token);
      }
    } else {
      visibleText = rawAccumulated;
      onChunk(visibleText);
    }

    if (!sawFirst && visibleText.trim()) {
      sawFirst = true;
      trace({ type: "first" });
    }
  }

  trace({ type: "done", chars: visibleText.length });
}
