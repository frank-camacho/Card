// src/vite-env.d.ts

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  // Aquí puedes añadir más variables si las necesitas:
  // readonly VITE_OTRA_COSA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
