import type { DefaultNodeTypes, SerializedBlockNode } from '@payloadcms/richtext-lexical';
import type { JSXConverters } from '@payloadcms/richtext-lexical/react';
import { BannerBlock } from '@/blocks/Banner/Component';
import { CallToActionBlock } from '@/blocks/CallToAction/Component';
import type { CodeBlockProps } from '@/blocks/Code/Component';
import { CodeBlock } from '@/blocks/Code/Component';
import { MediaBlock } from '@/blocks/MediaBlock/Component';
import type {
  BannerBlock as BannerBlockProps,
  CallToActionBlock as CTABlockProps,
  MediaBlock as MediaBlockProps,
} from '@/payload-types';

type PageContentBlocks = CTABlockProps | MediaBlockProps | BannerBlockProps | CodeBlockProps;
type SerializedNodeType = SerializedBlockNode<PageContentBlocks>;

export type MyNodeTypes = DefaultNodeTypes | SerializedNodeType;
type BlockType = NonNullable<JSXConverters<MyNodeTypes>['blocks']>;

export const myBlocks: BlockType = {
  banner: ({ node }) => <BannerBlock className="col-start-2 mb-4" {...(node.fields as any)} />,
  mediaBlock: ({ node }) => (
    <MediaBlock
      className="col-start-1 col-span-3"
      imgClassName="m-0"
      {...(node.fields as any)}
      captionClassName="mx-auto max-w-[48rem]"
      enableGutter={false}
      disableInnerContainer={true}
    />
  ),
  code: ({ node }) => <CodeBlock className="col-start-2" {...(node.fields as any)} />,
  cta: ({ node }) => <CallToActionBlock {...(node.fields as any)} />,
};
