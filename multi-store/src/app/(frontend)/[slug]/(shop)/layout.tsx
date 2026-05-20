import type { ReactNode } from "react";

type ShopLayoutProps = {
	children: ReactNode;
	params: Promise<{
		slug: string;
	}>;
};

export default async function ShopLayout({ children }: ShopLayoutProps) {
	return <div className="min-h-screen">{children}</div>;
}
