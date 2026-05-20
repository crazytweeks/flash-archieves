import type { Block } from "payload";

export const NewsletterBlock: Block = {
	slug: "newsletter",
	interfaceName: "NewsletterBlock",
	fields: [
		{ name: "title", type: "text", defaultValue: "Stay in the loop" },
		{
			name: "subtitle",
			type: "text",
			defaultValue: "Get updates to your inbox",
		},
		{ name: "placeholder", type: "text", defaultValue: "you@example.com" },
		{ name: "buttonLabel", type: "text", defaultValue: "Subscribe" },
		{
			name: "consentText",
			type: "text",
			defaultValue: "I agree to receive emails.",
		},
		{
			name: "successMessage",
			type: "text",
			defaultValue: "Thanks for subscribing!",
		},
		{ name: "actionUrl", type: "text", label: "Form Action URL" },
	],
};
