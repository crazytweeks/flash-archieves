import { heroUIConfig } from "@repo/providers/styles/heroui";
import typography from "@tailwindcss/typography";
import tailwindcssAnimate from "tailwindcss-animate";

type Config = import("tailwindcss").Config;

const config: Config = {
	content: [
		"./components/**/*.{js,ts,jsx,tsx,mdx}",
		"./app/**/*.{js,ts,jsx,tsx,mdx}",
		"../../packages/payload-blocks/**/*.{js,ts,jsx,tsx,mdx}",
		"../../packages/custom-ui/**/*.{js,ts,jsx,tsx,mdx}",
		"../../node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
	],

	theme: {
		extend: {
			fontFamily: {
				sans: ["var(--font-sans)"],
				mono: ["var(--font-mono)"],
			},
			maxWidth: {
				container: "1200px",
			},
		},
	},
	darkMode: "class",
	plugins: [tailwindcssAnimate, heroUIConfig, typography],
};

export default config;
