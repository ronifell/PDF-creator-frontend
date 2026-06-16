/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PDF_API_URL?: string;
  readonly VITE_PDF_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
