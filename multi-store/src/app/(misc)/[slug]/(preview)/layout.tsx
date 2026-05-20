import { ThemeProviders } from "@repo/providers";
import { CartProvider } from "@/contexts/CartContext";

type LayoutParams = {
	slug: string;
};

export default async function PreviewLayout(props: {
	children: React.ReactNode;
	params: Promise<LayoutParams>;
}) {
	const { children, params } = props;
	const { slug } = await params;

	return (
		<ThemeProviders>
			<CartProvider tenantSlug={slug}>{children}</CartProvider>
		</ThemeProviders>
	);
}
