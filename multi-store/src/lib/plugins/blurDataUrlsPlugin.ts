import { blurDataUrlsPlugin } from "@repo/blur-data-urls";
import { LogoIconsCollection } from "@/collections/LogoIcons/config";
import { MediaCollection } from "@/collections/Media/config";

/**
 * import Image from 'next/image'
 *
 * <Image
 *      // Your other image settings
 *      placeholder="blur"
 *      blurDataURL={image.blurDataUrl ?? undefined}
 * />
 *
 */
const blurDataUrlsCMSPlugin = () =>
	blurDataUrlsPlugin({
		enabled: true,
		collections: [MediaCollection, LogoIconsCollection],
		// Blur data URLs Settings (Optional)
		blurOptions: {
			blur: 18,
			width: 32,
			height: "auto",
		},
	});

export { blurDataUrlsCMSPlugin };
