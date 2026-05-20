import RichText from "@/components/RichText";
import type { Product } from "@/payload-types";

type LexicalRichText = Product["longDescription"];

export async function ProductRichTextComponent(props: {
	content?: LexicalRichText;
	product?: Product;
}) {
	const { content } = props;
	if (!content) return null;
	return (
		<section className="prose max-w-none">
			<RichText data={content} />
		</section>
	);
}
