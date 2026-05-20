import { PayloadProvider } from "@repo/providers";
import type { Metadata, Viewport } from "next";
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
	width: "device-width",
	initialScale: 1,
};

export default async function RootLayout(props: { children: React.ReactNode }) {
	const { children } = props;

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<link rel="preconnect" href="https://fonts.googleapis.com" />
				<link
					rel="preconnect"
					href="https://fonts.gstatic.com"
					crossOrigin=""
				/>
				<link
					href="https://fonts.googleapis.com/css2?family=Libertinus+Keyboard&family=Story+Script&display=swap"
					rel="stylesheet"
				/>
			</head>

			<body
				// className="min-h-screen bg-background text-foreground"
				style={{
					fontFamily: "var(--font-sans)",
				}}
			>
				<PayloadProvider />
				{children}
			</body>
		</html>
	);
}
