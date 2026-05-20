import { ThemeProviders } from "@repo/providers";
import type { Metadata, Viewport } from "next";
import type React from "react";
import { ManagerHeader } from "@/components/manager/ManagerHeader";
import { ManagerSidebar } from "@/components/manager/ManagerSidebar";
import { VersionOverlay } from "@/components/manager/VersionOverlay";
import TenantSettingsHydrator from "@/components/tenant/TenantSettingsHydrator"; // alias should work, fallback relative: ../../components/tenant/TenantSettingsHydrator if needed
import "../../styles/globals.css";

export const metadata: Metadata = {
	title: {
		template: "%s | Manager",
		default: "Manager Dashboard",
	},
	description: "Service management and administrative interface",
};

interface ManagerLayoutProps {
	children: React.ReactNode;
}

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "white" },
		{ media: "(prefers-color-scheme: dark)", color: "black" },
	],
};

export default async function RootLayout(props: ManagerLayoutProps) {
	const { children } = props;

	return (
		<html lang="en" suppressHydrationWarning>
			<body
				// className="min-h-screen bg-background text-foreground"
				style={{
					fontFamily: "var(--font-sans)",
				}}
			>
				{/* <PayloadProvider /> */}
				<ThemeProviders>
					<TenantSettingsHydrator>
						<section className="min-h-screen bg-background">
							<ManagerHeader />
							<div className="flex">
								<ManagerSidebar />
								<main className="flex-1 p-6 lg:p-8">
									<div className="max-w-full mx-auto">{children}</div>
								</main>
							</div>
							<VersionOverlay />
						</section>
					</TenantSettingsHydrator>
				</ThemeProviders>
			</body>
		</html>
	);
}
