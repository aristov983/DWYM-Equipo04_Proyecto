import createError from "@fastify/error";

export const NotFound = createError(
	"ERR_NOT_FOUND",
	"Usuario no encontrado",
	404,
);

export const UltimoAdmin = createError(
	"ERR_LAST_ADMIN",
	"No se puede eliminar al único administrador activo",
	409,
);

export const TokenInvalido = createError(
	"ERR_RESET_TOKEN",
	"El enlace de recuperación no es válido o ya venció",
	400,
);

/**
 *
 * --- 2xx: ÉXITO (El servidor procesó bien la petición) ---
 * 200 OK           : Todo correcto (ideal para GET/PUT).
 * 201 Created      : Se creó un nuevo recurso exitosamente (ideal para POST).
 * 204 No Content   : Éxito, pero no hay datos que devolver (ideal para DELETE).
 *
 * --- 3xx: REDIRECCIÓN (El cliente debe tomar una acción extra) ---
 * 301 Moved Perm.  : La URL cambió permanentemente (SEO/Migraciones).
 * 304 Not Modified : El recurso no cambió, usar el caché del navegador.
 *
 * --- 4xx: ERROR DEL CLIENTE (El frontend mandó algo mal) ---
 * 400 Bad Request  : Petición inválida (faltan datos, formato incorrecto).
 * 401 Unauthorized : No autenticado (falta token o no estás logueado).
 * 403 Forbidden    : Autenticado, pero SIN PERMISOS para esta acción.
 * 404 Not Found    : El recurso o la ruta no existe.
 *
 * --- 5xx: ERROR DEL SERVIDOR (El backend falló) ---
 * 500 Server Error : Error inesperado en el código del backend (se rompió algo).
 * 502 Bad Gateway  : El servidor actuó como proxy y recibió una respuesta inválida.
 * 503 Unavailable  : Servidor caído, sobrecargado o en mantenimiento.
 */
