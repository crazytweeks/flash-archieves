import type { CollectionConfig } from "payload";

export const LogoIconsCollection: CollectionConfig = {
	slug: "logo_icons",
	dbName: "logo_icons",
	folders: true,
	labels: {
		singular: "Logo Icon",
		plural: "Logo Icons",
	},
	custom: {
		listOrder: 22,
	},
	admin: {
		group: "Media",
		description: "Manage your logo icons here.",
	},
	access: {
		read: () => true,
	},
	fields: [
		{
			name: "alt",
			type: "text",
			required: false,
		},
	],
	upload: {
		adminThumbnail: "thumbnail",
		focalPoint: true,
		formatOptions: {
			format: "webp",
			options: {
				quality: 60,
			},
		},
		imageSizes: [
			{
				name: "thumbnail",
				width: 300,
				formatOptions: {
					format: "webp",
					options: {
						quality: 50,
					},
				},
			},
			{
				name: "square",
				width: 500,
				height: 500,
				background: "white",
				formatOptions: {
					format: "webp",
					options: {
						quality: 70,
					},
				},
			},
		],
	},
};
