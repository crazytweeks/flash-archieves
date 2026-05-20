import { getPayload, type SendEmailOptions } from 'payload';
import payloadConfig from '@/payload.config';

const sendEmail = async (email: string, subject: string, html: string) => {
  const payload = await getPayload({
    config: payloadConfig,
  });

  const emailData = {
    to: email,
    subject,
    html,
    date: new Date().toISOString(),
  } satisfies SendEmailOptions;

  try {
    await payload.sendEmail(emailData);
    console.log(`Email sent to ${email}`);
  } catch (error) {
    console.error(`Failed to send email to ${email}:`, error);
  }
};

export { sendEmail };
