// One conversation shared by the home page's AK Bot panel and the chat window.
// Both read and write sessionStorage; writers announce changes with a "chatbot-sync" event
// so an already-open chat window can pick up a question asked in the hero.

const MESSAGES_KEY = "chatbot_messages";
const TOKEN_KEY = "chatbot_state_token";
export const SYNC_EVENT = "chatbot-sync";

export const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content:
    "I'm **AK Bot**, Adhirath's portfolio assistant. Ask about his work, his projects, how this site is built, or how to reach him.",
};

const FALLBACK_PATTERN = /\n*---\n*\[SYSTEM_FALLBACK\]/;

/** Split the backend's fallback marker off a reply. */
export function parseReply(content) {
  const isFallback = content.includes("[SYSTEM_FALLBACK]");
  const text = isFallback ? content.replace(FALLBACK_PATTERN, "").replace("[SYSTEM_FALLBACK]", "") : content;
  return { text, isFallback };
}

export function loadMessages() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(MESSAGES_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    // ignore unreadable storage
  }
  return [WELCOME_MESSAGE];
}

export function loadToken() {
  return sessionStorage.getItem(TOKEN_KEY) || null;
}

export function saveConversation(messages, token, { announce = false } = {}) {
  sessionStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else if (token === null) sessionStorage.removeItem(TOKEN_KEY);
  if (announce) window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

/** Add one question and its answer to the stored conversation and tell the chat window. */
export function appendExchange(question, answer, token) {
  const messages = loadMessages();
  const now = Date.now();
  messages.push({ id: now, role: "user", content: question });
  messages.push({ id: now + 1, role: "assistant", content: answer });
  saveConversation(messages, token ?? loadToken(), { announce: true });
}

export function openChat() {
  window.dispatchEvent(new CustomEvent("open-chatbot"));
}
