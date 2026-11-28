// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";

// https://astro.build/config
export default defineConfig({
  // No usamos Astro.session; evita que el adaptador cree/binde un KV.
  session: false,
  output: "server",
  // CSP con hashes: Astro calcula el hash de los scripts y estilos inline
  // que emite y lo envía como cabecera `content-security-policy` en las
  // respuestas SSR (en build estático iría en un <meta>).
  // Las cabeceras que no puede emitir Astro (frame-ancestors, HSTS, etc.)
  // las añade el middleware en src/middleware.ts.
  security: {
    csp: {
      algorithm: "SHA-256",
      directives: [
        "default-src 'self'",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests",
      ],
      styleDirective: {
        resources: ["'self'", "https://fonts.googleapis.com"],
      },
    },
  },
  adapter: cloudflare({
    // Usa wrangler.jsonc de la raíz: habilita locals.runtime con los
    // bindings (BUCKET_STATIC) también en desarrollo.
    configPath: "wrangler.jsonc",
    // Conecta los bindings al bucket real de Cloudflare en `astro dev`.
    // Requiere sesión activa (`npx wrangler login`).
    remoteBindings: true,
  }),
});
