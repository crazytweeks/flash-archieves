// Test data to verify our header and footer components
export const testTenantData = {
	slug: "test-store",
	domain: "test.example.com",
	siteName: "Test Store",
	theme: "nextjs",
	header: {
		design: "modern",
		showTopBar: true,
		logoVariant: "default",
		navItems: [
			{ label: "Home", url: "/", external: false },
			{ label: "Shop", url: "/shop", external: false },
			{ label: "About", url: "/about", external: false },
			{ label: "Contact", url: "/contact", external: false },
		],
	},
	footer: {
		design: "lessLinks",
		columns: [
			{
				title: "Quick Links",
				links: [
					{ label: "Home", url: "/" },
					{ label: "Shop", url: "/shop" },
					{ label: "About", url: "/about" },
				],
			},
			{
				title: "Support",
				links: [
					{ label: "Help Center", url: "/help" },
					{ label: "Contact", url: "/contact" },
					{ label: "Returns", url: "/returns" },
				],
			},
		],
		socialLinks: [
			{ platform: "Facebook", url: "https://facebook.com/teststore" },
			{ platform: "Twitter", url: "https://twitter.com/teststore" },
			{ platform: "Instagram", url: "https://instagram.com/teststore" },
		],
		contactInfo: {
			email: "hello@teststore.com",
			phone: "+1 (555) 123-4567",
			address: "123 Commerce St, City, State 12345",
		},
		showNewsletter: true,
	},
};

export const testHeaderSettings = testTenantData.header;
export const testFooterSettings = testTenantData.footer;
