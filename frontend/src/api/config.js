export const BASE_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000")
  : "";

export const USE_MOCK = import.meta.env.DEV && !import.meta.env.VITE_API_BASE_URL;

export function parseBackendError(errData, fallbackMsg = "An error occurred. Please try again.") {
  if (!errData) return fallbackMsg;
  
  if (typeof errData.detail === "string") {
    return errData.detail;
  }
  
  if (Array.isArray(errData.detail)) {
    return errData.detail
      .map(err => {
        const fieldPath = err.loc || [];
        const fieldName = fieldPath[fieldPath.length - 1];
        
        let readableField = fieldName;
        if (fieldName === "platform_info") readableField = "Platform info";
        else if (fieldName) readableField = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
        
        let msg = err.msg || "is invalid";
        if (msg.includes("value is not a valid email address")) {
          return "Please enter a valid email address.";
        }
        if (msg.includes("ensure this value has at least")) {
          const limit = err.ctx?.limit_value || "";
          return `${readableField} must be at least ${limit} characters long.`;
        }
        if (msg.includes("ensure this value has at most")) {
          const limit = err.ctx?.limit_value || "";
          return `${readableField} cannot exceed ${limit} characters.`;
        }
        
        return readableField ? `${readableField}: ${msg}` : msg;
      })
      .join(" ");
  }
  
  return typeof errData.detail === "object" ? JSON.stringify(errData.detail) : fallbackMsg;
}
