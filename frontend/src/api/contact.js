import { BASE_URL, USE_MOCK, parseBackendError } from "./config";

/**
 * Submit the contact form payload to the backend API.
 * @param {Object} data - Form fields { name, email, company, subject, message }
 * @returns {Promise<Object>} Response object on success
 */
export async function submitContactForm(data) {
  if (USE_MOCK) {
    // Simulated offline/mock delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { success: true, message: "Mock submission successful" };
  }

  const response = await fetch(`${BASE_URL}/api/contact`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    let errorDetail = "Failed to submit message";
    try {
      const errData = await response.json();
      errorDetail = parseBackendError(errData, errorDetail);
    } catch {
      // Non-JSON error body (e.g. a proxy error page) — keep the default message.
    }
    throw new Error(errorDetail);
  }

  return await response.json();
}
