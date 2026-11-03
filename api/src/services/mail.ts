import nodemailer, { type Transporter } from "nodemailer";
// Ethereal es servidor SMTP de prueba. Crea una cuenta descartable y devuelve una URL donde se ve el mail.
// Para produccion se cambia este transporte por uno real; el resto no cambia.
let transporte: Transporter | null = null;

async function obtenerTransporte(): Promise<Transporter> {
	if (transporte) return transporte;

	const cuenta = await nodemailer.createTestAccount();

	transporte = nodemailer.createTransport({
		host: cuenta.smtp.host,
		port: cuenta.smtp.port,
		secure: cuenta.smtp.secure,
		auth: { user: cuenta.user, pass: cuenta.pass },
	});

	return transporte;
}

export async function enviarMailRecuperacion(
	email: string,
	nombre: string,
	token: string,
): Promise<void> {
	const url = `${process.env.FRONT_URL ?? "http://localhost:4200"}/restablecer-password?token=${token}`;

	const info = await (await obtenerTransporte()).sendMail({
		from: '"SoyFitness" <no-responder@soyfitness.uy>',
		to: email,
		subject: "Recuperá tu contraseña",
		text:
			`Hola ${nombre},\n\n` +
			`Pediste recuperar tu contraseña. Entrá a este enlace:\n${url}\n\n` +
			`El enlace vence en 30 minutos y se puede usar una sola vez.\n` +
			`Si no fuiste vos, ignorá este mensaje.`,
	});

	// En Ethereal el mail no se entrega: se ve en esta URL.
	console.log("Mail de recuperación:", nodemailer.getTestMessageUrl(info));
}