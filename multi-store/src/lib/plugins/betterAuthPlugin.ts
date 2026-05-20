import { nextCookies } from "better-auth/next-js";
import { admin, haveIBeenPwned } from "better-auth/plugins";
import { passkey } from "better-auth/plugins/passkey";
import type {
	CollectionBeforeChangeHook,
	CollectionConfig,
	Field,
	SelectField,
} from "payload";
import {
	betterAuthPlugin,
	type SendAdminInviteEmailFn,
} from "payload-auth/better-auth";
import { isSuperAdmin } from "@/access/isSuperAdmin";
import type { User } from "@/payload-types";
import { sendEmail } from "../emailSender";

const sendInviteEmailFn: SendAdminInviteEmailFn = async ({
	email,
	payload,
	url,
}) => {
	try {
		await payload.sendEmail({
			to: email,
			subject: "Your admin invitation",
			html: `<p>You have been invited to become an admin. Click the link below to accept the invitation:</p>
				<a href="${url}">Accept Invitation</a>
			<p>If you did not expect this email, you can ignore it.</p>`,
		});

		return { success: true, message: "Invitation email sent successfully" };
	} catch (error) {
		console.error("Error sending invitation email:", error);
		return { success: false, message: "Failed to send invitation email" };
	}
};

const beforeRoleUpdate: CollectionBeforeChangeHook<User> = async ({
	data,
	req,
	originalDoc,
	operation,
	collection,
	context,
}) => {
	const superAdminEmail = process.env.PAYLOAD_SUPER_ADMIN_EMAIL;

	if (data.email === superAdminEmail) {
		data.role = "super-admin";
		return data;
	}

	return data;
};

const betterAuthCMSPlugin = () =>
	betterAuthPlugin({
		disabled: false,
		disableDefaultPayloadAuth: true,
		hidePluginCollections: false,
		users: {
			allowedFields: [
				"name",
				"profile.phone",
				"preferences.locale",
				"preferences.timezone",
				"preferences.theme",
				"preferences.emailMarketing",
				"preferences.productUpdates",
			],
			roles: ["user", "admin", "super-admin"],
			defaultAdminRole: "admin",
			adminRoles: ["admin", "super-admin"],
			slug: "users",
			defaultRole: "user",
			collectionOverrides({ collection }) {
				const { fields, hooks, ...rest } = collection;

				const roleField = fields.find(
					(f) => f.type === "select" && f.name === "role",
				) as SelectField | undefined;
				const otherFields = fields.filter(
					(f) => !(f.type === "select" && f.name === "role"),
				) as Field[];

				const updatedRoleField: Field | undefined = roleField
					? {
							...roleField,
							admin: {
								...roleField.admin,
								description:
									"Only a super-admin can change the role of a user. Admins can create and manage users with the 'user' role.",
								position: "sidebar",
							},
							access: {
								...roleField.access,
								update: ({ req }) => isSuperAdmin(req.user),
							},
						}
					: undefined;

				const conf: CollectionConfig = {
					fields: [
						...(updatedRoleField ? [updatedRoleField] : []),
						...otherFields,
					],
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
			loginMethods: ["emailPassword", "google", "github", "passkey"],
		},
		adminInvitations: {
			sendInviteEmail: sendInviteEmailFn,
		},
		accounts: {
			slug: "userAccounts",
		},
		sessions: {
			slug: "userSessions",
		},
		verifications: {
			slug: "verifications",
		},
		betterAuthOptions: {
			// rateLimit: {
			// 	storage: "database",
			// 	customStorage: {

			// 	},
			// 	window: 60,
			// 	max: 100,
			// },
			secret: process.env.PAYLOAD_AUTH_SECRET,

			advanced: {
				// useSecureCookies: process.env.NODE_ENV === "production",
				// crossSubDomainCookies: {
				// 	enabled: true,
				// 	domain:
				// 		process.env.COOKIE_DOMAIN || process.env.NEXT_PUBLIC_SERVER_URL,
				// },
			},
			appName: "Flash CMS",
			baseURL: process.env.NEXT_PUBLIC_SERVER_URL,
			trustedOrigins: async (req) => {
				const origin = req.headers.get("origin");
				const trusted = [origin, process.env.NEXT_PUBLIC_SERVER_URL].filter(
					(e) => typeof e === "string" && e.length > 0,
				) as string[];
				return trusted;
			},
			emailAndPassword: {
				enabled: true,
				minPasswordLength: 8,
				requireEmailVerification: true,
				maxPasswordLength: 32,

				sendResetPassword({ user, token }) {
					const { email, name } = user;

					const customUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/reset-password?token=${token}`;

					// Send the email using your preferred email provider
					return sendEmail(
						email,
						"Reset your password",
						`<p>Hello ${name},</p>
						<p>Click the link below to reset your password:</p>
						<a href="${customUrl}">Reset Password</a>
						<p>If you did not request this, please ignore this email.</p>`,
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
						"Verify your email",
						`<p>Hello ${name},</p>
					<p>Click the link below to verify your email:</p>
					<a href="${verificationUrl}">Verify Email</a>
					<p>If you did not request this, please ignore this email.</p>`,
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
				accountLinking: {
					enabled: true,
					updateUserInfoOnLink: true,
					trustedProviders: ["google", "github"],
				},
			},
			plugins: [admin(), nextCookies(), haveIBeenPwned(), passkey()],
		},
	});

export { betterAuthCMSPlugin };
