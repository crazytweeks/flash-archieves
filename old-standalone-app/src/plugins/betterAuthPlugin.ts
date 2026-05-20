import { nextCookies } from 'better-auth/next-js';
import { admin, haveIBeenPwned } from 'better-auth/plugins';
import type {
  CollectionBeforeChangeHook,
  CollectionConfig,
  PayloadRequest,
  SelectField,
} from 'payload';
import { sendEmail } from '@/lib/emailSender';
import type { User } from '@/payload-types';
import { getServerSideURL } from '@/utilities/getURL';
import { betterAuthPlugin, type SendAdminInviteEmailFn } from './custom/better-auth-payload';

const sendInviteEmailFn: SendAdminInviteEmailFn = async ({ email, payload, url }) => {
  try {
    await payload.sendEmail({
      to: email,
      subject: 'Your admin invitation',
      html: `<p>You have been invited to become an admin. Click the link below to accept the invitation:</p>
				<a href="${url}">Accept Invitation</a>
			<p>If you did not expect this email, you can ignore it.</p>`,
    });

    return { success: true, message: 'Invitation email sent successfully' };
  } catch (error) {
    console.error('Error sending invitation email:', error);
    return { success: false, message: 'Failed to send invitation email' };
  }
};

const beforeRoleUpdate: CollectionBeforeChangeHook<User> = async ({ data }) => {
  const superAdminEmail = process.env.PAYLOAD_SUPER_ADMIN_EMAIL;

  if (data.email === superAdminEmail) {
    data.roles = ['super-admin'] as const;
    return data;
  }

  return data;
};

const userRoles = [
  {
    label: 'User',
    value: 'user',
  },
  {
    label: 'Custom',
    value: 'custom',
  },
  {
    label: 'Admin',
    value: 'admin',
  },
  {
    label: 'Super Admin',
    value: 'super-admin',
  },
] as const;

const betterAuthCMSPlugin = () =>
  betterAuthPlugin({
    disabled: false,
    disableDefaultPayloadAuth: true,
    hidePluginCollections: false,
    users: {
      allowedFields: [
        'name',
        'profile.phone',
        'preferences.locale',
        'preferences.timezone',
        'preferences.theme',
        'preferences.emailMarketing',
        'preferences.productUpdates',
      ],
      roles: userRoles.map((role) => role.value),
      defaultAdminRole: userRoles.find((role) => role.value === 'admin')?.value || 'admin',
      adminRoles: ['admin', 'super-admin', 'custom'],
      slug: 'users',
      roleFieldName: 'roles', // Standardize on 'roles'

      defaultRole: userRoles.find((role) => role.value === 'user')?.value || 'user',
      collectionOverrides({ collection }) {
        const { fields, hooks, ...rest } = collection;

        // Match the roleFieldName ('roles')
        const roleField = fields.find(
          (f) => (f.type === 'text' || f.type === 'select') && f.name === 'roles'
        ) as SelectField | undefined;

        const roleFieldIndex = fields.findIndex(
          (f) => (f.type === 'text' || f.type === 'select') && f.name === 'roles'
        );

        const clonedFields = [...fields];

        const updatedRoleField: SelectField | undefined = roleField
          ? {
              ...roleField,
              type: 'select',
              options: userRoles.map((role) => ({
                label: role.label,
                value: role.value,
              })),
              admin: {
                ...roleField.admin,
                description:
                  "Only a super-admin can change the role of a user. Admins can create and manage users with the 'user' role.",
              },
              access: {
                ...roleField.access,
                update: ({ req }: { req: PayloadRequest }) =>
                  Boolean(
                    req.user &&
                      'collection' in req.user &&
                      req.user.collection === 'users' &&
                      (req.user as User).roles?.includes('super-admin')
                  ),
              },
            }
          : undefined;

        if (updatedRoleField) clonedFields[roleFieldIndex] = updatedRoleField;

        const conf: CollectionConfig = {
          fields: clonedFields,
          hooks: {
            ...hooks,
            beforeChange: [...(hooks?.beforeChange || []), beforeRoleUpdate],
          },
          ...rest,
        };

        return conf;
      },
    },
    admin: {
      loginMethods: ['emailPassword', 'google', 'github'],
    },
    adminInvitations: {
      sendInviteEmail: sendInviteEmailFn,
    },
    accounts: {
      slug: 'userAccounts',
    },
    sessions: {
      slug: 'userSessions',
    },
    verifications: {
      slug: 'verifications',
    },
    betterAuthOptions: {
      secret: process.env.PAYLOAD_AUTH_SECRET,
      appName: 'Flash CMS',
      baseURL: getServerSideURL(),
      trustedOrigins: [getServerSideURL()],
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        requireEmailVerification: true,
        maxPasswordLength: 32,

        sendResetPassword({ user, token }) {
          const { email, name } = user;

          const customUrl = `${getServerSideURL()}/reset-password?token=${token}`;

          // Send the email using your preferred email provider
          return sendEmail(
            email,
            'Reset your password',
            `<p>Hello ${name},</p>
						<p>Click the link below to reset your password:</p>
						<a href="${customUrl}">Reset Password</a>
						<p>If you did not request this, please ignore this email.</p>`
          );
        },
      },
      socialProviders: {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
        github: {
          clientId: process.env.GITHUB_CLIENT_ID as string,
          clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        },
      },
      emailVerification: {
        sendOnSignUp: true,
        sendOnSignIn: true,
        sendVerificationEmail(data, _request) {
          const { email, name } = data.user;
          const verificationUrl = data.url;

          // Send the email using your preferred email provider
          return sendEmail(
            email,
            'Verify your email',
            `<p>Hello ${name},</p>
					<p>Click the link below to verify your email:</p>
					<a href="${verificationUrl}">Verify Email</a>
					<p>If you did not request this, please ignore this email.</p>`
          );
        },
      },
      session: {
        cookieCache: {
          enabled: true,
          maxAge: 5 * 60, // Cache duration in seconds
        },
      },
      account: {
        updateAccountOnSignIn: true,
        storeStateStrategy: 'cookie',
        accountLinking: {
          enabled: true,
          updateUserInfoOnLink: true,
          trustedProviders: ['google', 'github', 'facebook', 'email-password'],
        },
      },
      plugins: [admin(), nextCookies(), haveIBeenPwned()],
    },
  });

export { betterAuthCMSPlugin };
