import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import { createTransport } from 'nodemailer';

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_SECURE,
  SMTP_USER,
  SMTP_PASS,
  SMTP_FROM_ADDRESS,
  SMTP_FROM_NAME,
} = process.env;

const auth =
  SMTP_USER && SMTP_PASS
    ? {
        user: SMTP_USER,
        pass: SMTP_PASS,
      }
    : undefined;

const secure = SMTP_SECURE === 'true' || SMTP_SECURE === '1';

const transport = createTransport({
  host: SMTP_HOST ?? 'localhost',
  port: SMTP_PORT ? parseInt(SMTP_PORT, 10) : 587,
  secure: secure,
  auth: secure ? auth : undefined,
  tls: {
    rejectUnauthorized: secure ? undefined : false,
  },
});

const verifyEmailTransport = () =>
  transport
    .verify()
    .then(() => true)
    .catch((error) => {
      return new Error(error.message ?? 'SMTP transport verification failed', {
        cause: error.cause,
      });
    });

const emailPayloadAdaptor = nodemailerAdapter({
  transport,
  defaultFromAddress: SMTP_FROM_ADDRESS || 'info@flash-cms.online',
  defaultFromName: SMTP_FROM_NAME || 'Flash CMS',
});

async function sendTransportEmail(options: {
  from: string;
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
}) {
  const info = await transport.sendMail({
    from: options.from,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  });
  return info;
}

export { emailPayloadAdaptor, sendTransportEmail, verifyEmailTransport };
