import type { CollectionBeforeChangeHook } from 'payload';
import type { BlurDataUrlsPluginOptions } from '../types';
import { generateDataUrl } from '../utilities/generateDataUrl';
import { getIncomingFiles } from '../utilities/getIncomingFiles';

const sharpSupportedFormats = ['jpeg', 'png', 'webp', 'tiff', 'avif', 'gif', 'jpg'];

export const createBeforeChangeHook = (
  options: BlurDataUrlsPluginOptions['blurOptions']
): CollectionBeforeChangeHook => {
  return async ({ req, data }) => {
    const files = getIncomingFiles({ data, req });

    for (const file of files) {
      const mime = file.mimeType || '';
      const isSupportedImage = sharpSupportedFormats.some((format) =>
        mime.toLowerCase().includes(format)
      );

      if (!mime.includes('image/') || !isSupportedImage) {
        continue;
      }

      data.blurDataUrl = await generateDataUrl(file, options);
    }

    return data;
  };
};
