import type { Block } from "payload";

export const CarouselBlock: Block = {
	slug: "carousel",
	interfaceName: "CarouselBlockProps",
	fields: [
		{ name: "title", type: "text" },
		{
			name: "slides",
			type: "array",
			fields: [
				{ name: "image", type: "upload", relationTo: "media", required: true },
				{ name: "heading", type: "text" },
				{ name: "subheading", type: "text" },
				{ name: "link", type: "text" },
			],
		},
		{ name: "autoplay", type: "checkbox", defaultValue: true },
		{ name: "interval", type: "number", defaultValue: 5000 },
	],
};
