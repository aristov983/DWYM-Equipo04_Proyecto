import nodemailer, { type Transporter } from "nodemailer";

const REMITENTE = '"CENOVA" <soporte@cenova.online>';

let transporte: Transporter | null = null;

//Resend manda por HTTPS en vez de SMTP hacemos esto porque Render bloquea SMTP
async function enviarPorResend(
  destinatario: string,
  asunto: string,
  texto: string,
): Promise<void> {
  const respuesta = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: REMITENTE,
      to: [destinatario],
      subject: asunto,
      text: texto,
    }),
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(`Resend respondió ${respuesta.status}: ${detalle}`);
  }
}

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

  const asunto = "Recuperá tu contraseña";
  const texto =
    `Hola ${nombre},\n\n` +
    `Pediste recuperar tu contraseña. Entrá a este enlace:\n${url}\n\n` +
    `El enlace vence en 30 minutos y se puede usar una sola vez.\n` +
    `Si no fuiste vos, ignorá este mensaje.`;

  // En produccion (Render) va por HTTPS; en local, por SMTP o Ethereal.
  if (process.env.RESEND_API_KEY) {
    await enviarPorResend(email, asunto, texto);
    return;
  }

  const info = await (await obtenerTransporte()).sendMail({
    from: REMITENTE,
    to: email,
    subject: asunto,
    text: texto,
  });

  const urlEthereal = nodemailer.getTestMessageUrl(info);
  if (urlEthereal) {
    console.log("Mail de recuperación (Ethereal, NO se entrega):", urlEthereal);
  } else {
    console.log("Mail de recuperación enviado a", email);
  }
}