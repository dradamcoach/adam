/*
 * How the site reaches Apps Script (welcome mail, phone push, chat AI,
 * the specialist advisor, Drive files).
 *
 * 'appsscript' — the browser posts to the Apps Script URL in settings/public.
 *   This is how the live site works today. Keep it until the steps below are done.
 * 'functions'  — the browser calls the forwardScript Cloud Function, which reads
 *   the URL from settings/server, so the URL is no longer public.
 *
 * Before switching to 'functions' (docs/PRE-DEPLOY.md):
 *   1. firebase deploy --only functions   (needs the Blaze plan)
 *   2. copy settings/public.url to settings/server.url
 *   3. switch this file to 'functions', merge, and check welcome mail + push once
 *   4. only then delete url from settings/public
 */
export const PLATFORM = {
  backend: 'appsscript',
  functionsOrigin: 'https://us-central1-adam-32e6c.cloudfunctions.net'
};
