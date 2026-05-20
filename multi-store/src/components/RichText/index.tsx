import type { SerializedLinkNode } from "@payloadcms/richtext-lexical";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import {
	type JSXConvertersFunction,
	LinkJSXConverter,
	RichText as RichTextWithoutBlocks,
} from "@payloadcms/richtext-lexical/react";
import { cn } from "@/utils/ui";
import { type MyNodeTypes, myBlocks } from "./blocks";
import { TextJSXConverter } from "./converters/TextJSXConverter";

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }) => {
	if (!linkNode.fields.doc) return "";
	const { value, relationTo } = linkNode.fields.doc;
	if (typeof value !== "object") {
		throw new Error("Expected value to be an object");
	}
	const slug = value.slug;
	return relationTo === "posts"
		? `/posts/${slug}`
		: relationTo === "shop_items"
			? `/products/${slug}`
			: `/${slug}`;
};

const jsxConverters: JSXConvertersFunction<MyNodeTypes> = ({
	defaultConverters,
}) => ({
	...defaultConverters,
	...TextJSXConverter,
	...LinkJSXConverter({ internalDocToHref }),
	blocks: myBlocks,
});

type Props = {
	data: SerializedEditorState;
	enableGutter?: boolean;
	enableProse?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

export default function RichText(props: Props) {
	const { className, enableProse = true, enableGutter = true, ...rest } = props;
	return (
		<RichTextWithoutBlocks
			converters={jsxConverters}
			className={cn(
				{
					"container ": enableGutter,
					"max-w-none": !enableGutter,
					"mx-auto prose md:prose-md dark:prose-invert ": enableProse,
				},
				className,
			)}
			{...rest}
		/>
	);
}
