import { getServerSideURL } from "@/utils/getURL";

const NEXT_PUBLIC_SERVER_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
	? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
	: (process.env.__NEXT_PRIVATE_ORIGIN ?? "http://localhost:3000");

const defaultDomains = [
	"https://flash-cms.online",
	"https://multisofts.com",
	"https://mugilu.space",
	"http://localhost:3000",
	"https://goldfish-harmless-severely.ngrok-free.app",
	NEXT_PUBLIC_SERVER_URL,
	getServerSideURL(),
]
	.map((url) => {
		try {
			const parsedUrl = new URL(url);

			return parsedUrl;
		} catch (_e: unknown) {
			return null;
		}
	})
	.filter((e) => e !== null);

const hostedDomains = async () => {
	// Implement vercel api to fetch connected domains.

	return defaultDomains;
};

export { defaultDomains, hostedDomains };
