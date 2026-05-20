import type { FC } from "react";
import type { Tenant } from "@/payload-types";
import {
	FullColumnsFooter,
	LessLinksFooter,
	SimpleFooter,
} from "./footer/designs";
import { MinimalHeader, ModernHeader, SimpleHeader } from "./header/designs";

// Sample tenant data for testing
const sampleTenant: Tenant = {
	id: "test-tenant",
	name: "Test Store",
	siteName: "Test Store",
	isActive: true,
	header: {
		design: "modern",
		showThemeSwitcher: true,
		isBlurred: true,
		isBordered: true,
		maxWidth: "full",
		position: "static",
		shouldHideOnScroll: false,
		navItems: [
			{
				id: "nav-1",
				links: [
					{
						id: "link-1",
						link: {
							type: "custom",
							label: "Home",
							url: "/",
						},
					},
					{
						id: "link-2",
						link: {
							type: "custom",
							label: "Shop",
							url: "/shop",
						},
					},
					{
						id: "link-3",
						link: {
							type: "custom",
							label: "About",
							url: "/about",
						},
					},
				],
			},
		],
	},
	footer: {
		design: "lessLinks",
		columns: [
			{
				id: "col-1",
				title: "Quick Links",
				links: [
					{
						id: "footer-links-1",
						links: [
							{
								id: "footer-link-1",
								link: {
									type: "custom",
									label: "Home",
									url: "/",
								},
							},
						],
					},
				],
			},
		],
		socialLinks: [
			{
				id: "social-1",
				platform: "Twitter",
				url: "https://twitter.com",
			},
		],
		bottomText: "© {YEAR} Test Store. All rights reserved.",
	},
	updatedAt: new Date().toISOString(),
	createdAt: new Date().toISOString(),
} as Tenant;

interface TestComponentProps {
	headerDesign?: "minimal" | "modern" | "simple";
	footerDesign?: "lessLinks" | "fullColumns" | "simple";
}

const TestTenantComponents: FC<TestComponentProps> = ({
	headerDesign = "modern",
	footerDesign = "lessLinks",
}) => {
	const headerProps = {
		header: sampleTenant.header,
		siteName: sampleTenant.siteName,
		siteLogo: sampleTenant.siteLogo,
	};

	const footerProps = {
		footer: sampleTenant.footer,
		siteName: sampleTenant.siteName,
	};

	const HeaderComponent =
		headerDesign === "minimal"
			? MinimalHeader
			: headerDesign === "simple"
				? SimpleHeader
				: ModernHeader;

	const FooterComponent =
		footerDesign === "fullColumns"
			? FullColumnsFooter
			: footerDesign === "simple"
				? SimpleFooter
				: LessLinksFooter;

	return (
		<div className="min-h-screen flex flex-col">
			<HeaderComponent {...headerProps} />
			<main className="flex-1 p-8">
				<div className="max-w-4xl mx-auto">
					<h1 className="text-4xl font-bold mb-8 text-center">
						Tenant Components Test
					</h1>
					<p className="text-lg text-center text-muted-foreground mb-8">
						Testing header design: <strong>{headerDesign}</strong> and footer
						design: <strong>{footerDesign}</strong>
					</p>
					<div className="space-y-4">
						<p>
							This is a test page to validate that our tenant header and footer
							components are working correctly with the new type system.
						</p>
						<p>
							The components should properly handle the nested link structure
							from the Payload CMS tenant configuration.
						</p>
					</div>
				</div>
			</main>
			<FooterComponent {...footerProps} />
		</div>
	);
};

export default TestTenantComponents;
