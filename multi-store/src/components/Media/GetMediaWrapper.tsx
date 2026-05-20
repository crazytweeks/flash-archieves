import payloadConfig from "@payload-config";
import { getPayload } from "payload";
import type { FC } from "react";
import { Media } from "./index";

type Props = {
	media:
		| {
				id?: number;
				alt?: string;
				url?: string;
				mimeType?: string;
		  }
		| {
				id: number;
		  }
		| null;
};

const getMedia = async (media: Props["media"]) => {
	if (!media || typeof media !== "object") return null;

	const payload = await getPayload({ config: payloadConfig });

	const mediaData = await payload.find({
		collection: "media",
		where: {
			id: {
				equals: media.id,
			},
		},
		limit: 1,
		// select: {
		//     id: true,
		//     alt: true,
		//     url: true,
		//     mimeType: true,
		// },
	});

	return mediaData.docs?.[0] ?? null;
};

const GetMediaWrapper: FC<Props> = async ({ media }) => {
	if (!media) return null;

	const mediaData = await getMedia(media);

	return (
		<div>
			<Media resource={mediaData} />
		</div>
	);
};

export default GetMediaWrapper;
