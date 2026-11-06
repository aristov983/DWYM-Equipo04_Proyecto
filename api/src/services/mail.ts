import nodemailer, { type Transporter } from "nodemailer";

let transporte: Transporter | null = null;

async function obtenerTransporte(): Promise<Transporter> {
  if (transporte) return transporte;

  // Con SMTP configurado manda mails de verdad. Sin el, cae a Ethereal
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    const puerto = Number(process.env.SMTP_PORT ?? 465);

    transporte = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: puerto,
      secure: puerto === 465, // 465 es SSL directo; 587 es STARTTLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    return transporte;
  }

  const cuenta = await nodemailer.createTestAccount();
  transporte = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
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
		from: '"CENOVA" <soporte@cenova.online>',
		to: email,
		subject: "Recuperá tu contraseña",
		text:
			`Hola ${nombre},\n\n` +
			`Pediste recuperar tu contraseña. Entrá a este enlace:\n${url}\n\n` +
			`El enlace vence en 30 minutos y se puede usar una sola vez.\n` +
			`Si no fuiste vos, ignorá este mensaje.`,
	});

	//en Ethereal el mail no se entrega: se ve en esta URL.
	console.log("Mail de recuperación:", nodemailer.getTestMessageUrl(info));
}