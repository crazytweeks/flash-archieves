import { ThemeProviders } from "@repo/providers";
import { Suspense } from "react";
import TenantFooter from "@/components/tenant/footer/TenantFooter";
import TenantHeader from "@/components/tenant/header/TenantHeader";
import { TenantOverlays } from "@/components/tenant/TenantOverlays";
import { CartProvider } from "@/contexts/CartContext";

type LayoutParams = {
	slug: string;
};

export default async function RootLayout(props: {
	children: React.ReactNode;
	params: Promise<LayoutParams>;
}) {
	const { children, params } = props;
	const { slug } = await params;

	return (
		<ThemeProviders>
			<CartProvider tenantSlug={slug}>
				<Suspense fallback={<div>Loading...</div>}>
					<TenantHeader params={params} />
				</Suspense>
				{children}
				<Suspense fallback={<div>Loading...</div>}>
					<TenantFooter params={params} />
				</Suspense>
				<Suspense fallback={null}>
					<TenantOverlays params={params} />
				</Suspense>
			</CartProvider>
		</ThemeProviders>
	);
}
