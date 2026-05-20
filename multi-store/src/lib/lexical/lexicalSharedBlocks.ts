import { sharedBlocks } from "@repo/payload-blocks/blocks";

export const lexicalSharedBlocks = () =>
	sharedBlocks({
		testimonial: {
			avatarCollectionSlug: "logo_icons",
		},
		media: {
			mediaCollectionSlug: "media",
		},
		faq: {
			imageCollectionSlug: "media",
		},
		marquee: {
			logoCollectionSlug: "logo_icons",
		},
	});
