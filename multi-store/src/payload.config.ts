import path from "node:path";
import { fileURLToPath } from "node:url";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";
import { en } from "payload/i18n/en";
import sharp from "sharp";
// import { pl } from "payload/i18n/pl";
import { customTranslationsObject } from "@/components/payload/custom-translations";
import { payloadGlobals } from "@/globals";
import { adminConfig } from "@/lib/adminConfig";
import { payloadCollections } from "@/lib/collections";
import { dbAdaptor } from "@/lib/dbAdaptor";
import { emailPayloadAdaptor } from "@/lib/email";
import { plugins } from "@/lib/plugins";
import { onPayloadInit } from "./lib/onPayloadInit";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
	admin: adminConfig,
	onInit: onPayloadInit,
	email: emailPayloadAdaptor,
	collections: payloadCollections,
	editor: lexicalEditor(),
	globals: payloadGlobals,
	secret: process.env.PAYLOAD_SECRET || "",
	typescript: {
		outputFile: path.resolve(dirname, "payload-types.ts"),
	},
	db: dbAdaptor(),
	sharp,
	plugins: plugins,
	serverURL:
		process.env.PAYLOAD_PUBLIC_SERVER_URL ||
		process.env.NEXT_PUBLIC_SERVER_URL ||
		"http://localhost:3000",
	cors: "*",
	i18n: {
		supportedLanguages: { en },
		fallbackLanguage: "en",
		translations: customTranslationsObject,
	},
	localization: {
		locales: ["en"],
		defaultLocale: "en",
	},
});
