/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIVETOOLS_URL?: string;
  readonly VITE_FIVETOOLS_USERNAME?: string;
  readonly VITE_FIVETOOLS_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
