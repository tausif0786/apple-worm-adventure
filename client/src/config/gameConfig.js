const configuredName = import.meta.env.VITE_GAME_NAME;

export const GAME_NAME = (configuredName || "APPLE WORM ADVENTURE").trim();

export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).trim();

export function syncDocumentMetadata() {
  if (typeof document !== "undefined") {
    document.title = GAME_NAME;
  }
}
