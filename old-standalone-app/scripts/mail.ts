import nodemailer from 'nodemailer';

const env = Bun.env;

const config = {
  host: env.SMTP_HOST,
  port: parseInt(env.SMTP_PORT || '587', 10),
  secure: env.SMTP_SECURE === 'true',
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
};

const transporter = nodemailer.createTransport(config);

async function mailOperation() {
  const [action, arg] = Bun.argv.slice(2);

  try {
    switch (action) {
      case 'test':
        await transporter.verify();
        console.log('✅ SMTP configuration is correct!');
        break;
      case 'send': {
        if (!arg) {
          console.error('❌ Recipient email required');
          return;
        }
        const info = await transporter.sendMail({
          from: env.SMTP_FROM || env.SMTP_USER,
          to: arg,
          subject: 'Flash Lightning - Test Email',
          text: 'This is a test email from your Flash Lightning management script.',
          html: '<b>This is a test email from your Flash Lightning management script.</b>',
        });
        console.log(`✅ Message sent: ${info.messageId}`);
        break;
      }
      default:
        console.error(`Unknown mail action: ${action}`);
    }
  } catch (err: any) {
    console.error(`❌ Mail error: ${err.message}`);
  }
}

await mailOperation();
