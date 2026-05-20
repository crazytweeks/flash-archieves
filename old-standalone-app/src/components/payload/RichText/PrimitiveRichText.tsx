import type { DefaultTypedEditorState, SerializedLinkNode } from '@payloadcms/richtext-lexical';
import { RichText as LexicalRichText, LinkJSXConverter } from '@payloadcms/richtext-lexical/react';
import { cn } from '@/utilities/ui';
import { TextJSXConverter } from './converters/TextJSXConverter';

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }) => {
  if (!linkNode.fields?.doc) return '';
  const { value, relationTo } = linkNode.fields.doc;
  if (typeof value !== 'object') {
    throw new Error('Expected value to be an object');
  }
  const slug = value.slug;
  return relationTo === 'posts' ? `/posts/${slug}` : `/${slug}`;
};

const jsxConverters = ({ defaultConverters }: { defaultConverters: any }) => ({
  ...defaultConverters,
  ...TextJSXConverter,
  ...LinkJSXConverter({ internalDocToHref }),
});

type Props = {
  data: DefaultTypedEditorState;
  enableGutter?: boolean;
  enableProse?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

export function PrimitiveRichText(props: Props) {
  const { className, enableProse = true, enableGutter = true, ...rest } = props;

  if (!LexicalRichText) return null;

  return (
    // <LexicalRichText
    //   converters={jsxConverters}
    //   className={cn(
    //     'payload-richtext-primitive',
    //     {
    //       container: enableGutter,
    //       'max-w-none': !enableGutter,
    //       'mx-auto prose md:prose-md dark:prose-invert': enableProse,
    //     },
    //     className,
    //   )}
    //   {...rest}
    // />
    <div>
      <h2>
        PrimitiveRichText is not supported yet . See
        XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
      </h2>
      {JSON.stringify(props.data)}
    </div>
  );
}
