import { defineMiddleware } from "astro:middleware";

/**
 * Cabeceras de seguridad para las respuestas SSR del Worker.
 *
 * La CSP ya la emite Astro (`security.csp` en astro.config.mjs) como cabecera
 * `content-security-policy`; aquí solo se añaden las cabeceras que Astro no
 * genera. Los assets estáticos (favicon, CSS) los sirve el binding de assets
 * de Cloudflare y no pasan por el Worker, por eso también hay un
 * `public/_headers` con el mismo juego de cabeceras.
 */

/** Segundos de vigencia de HSTS (2 años). */
const HSTS_MAX_AGE = 63_072_000;

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();

  // Strict-Transport-Security: solo HTTPS durante el periodo indicado.
  response.headers.set("Strict-Transport-Security", `max-age=${HSTS_MAX_AGE}; includeSubDomains`);

  // Evita que el navegador interprete la respuesta con un MIME distinto.
  response.headers.set("X-Content-Type-Options", "nosniff");

  // La página no debe embeberse en un iframe (clickjacking).
  response.headers.set("X-Frame-Options", "DENY");

  // Envía solo el origen (o ninguna referencia) en peticiones salientes.
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Desactiva capacidades de navegador que el sitio no usa.
  response.headers.set(
    "Permissions-Policy",
    "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  );

  return response;
});
