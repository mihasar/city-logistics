// timestamps.js
// Utility functions for generating seconds-level timestamps in 24-hour format.

export function getCurrentTime() {
  return new Date().toLocaleTimeString('he-IL', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}
