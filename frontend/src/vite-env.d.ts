/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The API's address when the web app is hosted apart from it, e.g. https://owner-internsync-api.hf.space */
  readonly VITE_API_URL?: string;
  /** "1" shows the quick demo sign-in on the login page of a production build (CR-13) */
  readonly VITE_DEMO_LOGIN?: string;
  /** The hosted demo's passwords for the quick sign-in: a JSON object of email to password */
  readonly VITE_DEMO_PASSWORDS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
