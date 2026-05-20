import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Config } from "payload";
import { UsersCollection } from "@/collections/Users/config";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const adminConfig: NonNullable<Config["admin"]> = {
	user: UsersCollection.slug,
	importMap: {
		baseDir: path.resolve(dirname),
	},
	livePreview: {
		collections: ["pages", "posts", "products"],

		breakpoints: [
			{
				label: "Mobile",
				name: "mobile",
				width: 375,
				height: 667,
			},
			{
				label: "Tablet",
				name: "tablet",
				width: 768,
				height: 1024,
			},
			{
				label: "Desktop",
				name: "desktop",
				width: 1440,
				height: 900,
			},
		],
	},
	components: {
		graphics: {
			Logo: "@/components/payload/Logo",
			Icon: "@/components/payload/Icon",
		},
		Nav: {
			path: "@/components/AdminNavbar#AdminNavbar",
		},
		beforeNavLinks: [
			"@/components/payload/AdminDashboardNavLink#AdminDashboardNavLink",
		],
	},
	meta: {
		icons: [
			{
				type: "image/svg+xml",
				url: "/flash/logo.svg",
				rel: "icon",
			},
		],
		title: "FLASH Admin",
		titleSuffix: "| Flash CMS",
	},
};

export { adminConfig };
