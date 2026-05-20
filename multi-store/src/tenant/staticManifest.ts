export interface StaticTenantEntry {
	appearance?: { theme?: string | null; siteName?: string | null };
	header?: {
		navItems?: Array<{
			label: string;
			url: string;
			external?: boolean | null;
			target?: string | null;
		}>;
	} | null;
	footer?: {
		columns?: Array<{
			title?: string | null;
			links?: Array<{ label: string; url: string }>;
		}>;
		socialLinks?: Array<{ platform?: string | null; url?: string | null }>;
	} | null;
	maintenance?: {
		enable?: boolean;
		title?: string | null;
		message?: string | null;
		contactEmail?: string | null;
		expectedReturn?: string | null;
	} | null;
	slug?: string | null;
	domain?: string | null;
}

export const TENANT_STATIC_MANIFEST: Record<string, StaticTenantEntry> = {
	// "localhost": { domain: "localhost", appearance: { theme: "dark", siteName: "Local Dev" } }
};
