import type { Payload } from "payload";

// 1x1 transparent PNG
const TINY_PNG_BASE64 =
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y8b1YkAAAAASUVORK5CYII=";

export async function createTinyMedia(
	payload: Payload,
	{ alt = "placeholder", tenant }: { alt?: string; tenant?: string } = {},
) {
	const buffer = Buffer.from(TINY_PNG_BASE64, "base64");
	const res = await payload.create({
		collection: "media",
		data: tenant ? { alt, tenant } : { alt },
		file: {
			data: buffer,
			mimetype: "image/png",
			name: `tiny-${Date.now()}.png`,
			size: buffer.byteLength,
		},
		overrideAccess: true,
		context: { disableSearchSync: true },
	});
	return res.id as string;
}
