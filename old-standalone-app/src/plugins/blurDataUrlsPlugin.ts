import { Media } from '@/collections/Media';
import { blurDataUrlsPlugin } from './custom/blur-data-urls';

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
    collections: [Media],
    // Blur data URLs Settings (Optional)
    blurOptions: {
      blur: 18,
      width: 32,
      height: 'auto',
    },
  });

export { blurDataUrlsCMSPlugin };
