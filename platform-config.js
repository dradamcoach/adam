/*
 * Where chat AI and file uploads go.
 * 'functions' — Cloud Functions that check the Firebase sign-in token.
 *   The function name is public. The token is sent as Authorization, not
 *   stored in a world-readable settings document.
 * 'off' — do not call a backend. The coach still sees the chat message.
 *
 * The old Apps Script URL is not read by the client anymore. If a URL is
 * still in settings/public, delete that field in the console (see
 * docs/PRE-DEPLOY.md) so it stops being public.
 */
export const PLATFORM = {
  aiBackend: 'functions',
  uploads: 'functions',
  functionsOrigin: 'https://us-central1-adam-32e6c.cloudfunctions.net'
};
