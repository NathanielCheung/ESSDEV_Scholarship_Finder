// The one place that reads frontend environment variables.
// Vite only exposes variables that start with VITE_, and it bakes
// them into the code when the app is built.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
  