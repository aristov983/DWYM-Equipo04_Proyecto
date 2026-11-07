import fp from "fastify-plugin";
import http from "node:http";
import type { FastifyError } from "fastify";

type DatabaseError = FastifyError & {
	constraint?: string;
};

export default fp(async (fastify) => {
	fastify.setErrorHandler(async (error, request, reply) => {
		const err = error as DatabaseError;

		let statusCode = err.statusCode || 500;
		let message = err.message;
		const errorCode = err.code || undefined;

		//errores de JWT
		if (err.code === "FST_JWT_NO_AUTHORIZATION_IN_HEADER") {
			statusCode = 401;
			message = "No está autenticado.";
		}

		if (err.code === "FST_JWT_AUTHORIZATION_TOKEN_EXPIRED") {
			statusCode = 401;
			message = "El token de autenticación ha expirado.";
		}

		if (err.code === "FST_JWT_AUTHORIZATION_TOKEN_INVALID") {
			statusCode = 401;
			message = "El token de autenticación no es válido.";
		}

		//restriccion UNIQUE de PostgreSQ
		if (err.code === "23505") {
			statusCode = 409;

			switch (err.constraint) {
				case "uq_usuarios_email":
					message = "El email ya se encuentra en uso.";
					break;

				case "uq_usuarios_telefono":
					message = "El teléfono ya se encuentra en uso.";
					break;

				case "uq_planes_nombre":
					message = "El nombre del plan ya se encuentra en uso.";
					break;

				case "uq_rutinas_entrenador_nombre":
					message = "Ya tenés una rutina con ese nombre.";
					break;

				default:
					message = "El recurso ya se encuentra registrado.";
					break;
			}
		}

		//restriccion CHECK de PostgreSQL
		if (err.code === "23514" && err.constraint === "ck_pagos_fecha") {
			statusCode = 400;
			message = "La fecha de pago no puede ser posterior a hoy.";
		}

		//restriccion FOREIGN KEY de PostgreSQL
		if (err.code === "23503" && err.constraint === "fk_detalle_ejercicio") {
			statusCode = 400;
			message = "Alguno de los ejercicios indicados no existe.";
		}

		if (statusCode >= 500) {
			console.log("Error 500 lanzado:");
			request.log.error(err);

			message = http.STATUS_CODES[statusCode] || "Internal Server Error";
		}

		return reply.code(statusCode).send({
			statusCode,
			error: http.STATUS_CODES[statusCode] || "Unknown Error",
			message,
			...(errorCode && { code: errorCode }),
		});
	});
});
