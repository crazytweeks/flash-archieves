import { payloadAiPlugin } from "@ai-stack/payloadcms";

const AiEnabled =
	process.env.AI_ENABLED === "true" || process.env.AI_ENABLED === "1";
const AiLogging =
	process.env.AI_LOGGING === "true" || process.env.AI_LOGGING === "1";

const AiCmsPlugin = () =>
	AiEnabled
		? payloadAiPlugin({
				collections: {
					posts: true,
					products: true,
					items: true,
					pages: true,
				},
				debugging: AiLogging,
				options: {
					enabledLanguages: ["en"],
				},
				globals: {
					shopGlobal: true,
					tasksPage: true,
				},
				uploadCollectionSlug: "media",
				generatePromptOnInit: AiEnabled,
				disableSponsorMessage: true,
				interfaceName: "AiCms",
				// generationModels: [
				// 	{
				// 		fields: ["title", "description"],
				// 		id: "gpt-5-nano",
				// 		name: "GPT-5 Nano",
				// 		output: "text",
				// 		supportsPromptOptimization: true,
				// 	},
				// ],
				access: {
					generate({ req }) {
						const user = req.user;

						if (!AiEnabled) {
							return false;
						}
						if (!user) {
							return false;
						}

						return user.role === "admin" || user.role === "super-admin";
					},
					settings({ req }) {
						const user = req.user;

						if (!AiEnabled) {
							return false;
						}
						if (!user) {
							return false;
						}

						return user.role === "admin" || user.role === "super-admin";
					},
				},
			})
		: undefined;

export { AiCmsPlugin };
