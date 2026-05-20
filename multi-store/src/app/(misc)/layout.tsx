import { PayloadProvider, ThemeProviders } from "@repo/providers";
import type { Metadata, Viewport } from "next";
import type React from "react";
import { getServerSideURL } from "@/utils/getURL";
import { mergeOpenGraph } from "@/utils/mergeOpenGraph";
import "../../styles/globals.css";

export const metadata: Metadata = {
	metadataBase: new URL(getServerSideURL()),
	openGraph: mergeOpenGraph(),
};

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "white" },
		{ media: "(prefers-color-scheme: dark)", color: "black" },
	],
};

export default async function RootLayout(props: { children: React.ReactNode }) {
	const { children } = props;

	return (
		<html lang="en" suppressHydrationWarning>
			<body
				// className="min-h-screen bg-background text-foreground"
				style={{
					fontFamily: "var(--font-sans)",
				}}
			>
				<PayloadProvider />
				<ThemeProviders>
					<main>{children}</main>
				</ThemeProviders>
			</body>
		</html>
	);
}
