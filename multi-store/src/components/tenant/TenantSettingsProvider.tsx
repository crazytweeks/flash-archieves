import { headers } from "next/headers";
import type { Tenant } from "@/payload-types";
import type { MinimalTenantSettings } from "@/utils/getGlobals";
import { getCachedTenantSettings } from "@/utils/getGlobals";
import TenantUIClientProvider from "./TenantUIClientProvider";
import ThemeApplier from "./ThemeApplier";

// Loosened types for client hydration compatibility
export interface TenantUIContextValue {
	theme: Tenant["appearance"] | string | null; // theme name or null

	maintenance: Tenant["maintenance"] | null;
	raw: MinimalTenantSettings | null; // original server shape when available
}

// (Client context & hook moved to TenantUIClientProvider.tsx)

interface Props {
	slug?: string;
	children?: React.ReactNode;
}

export default async function TenantSettingsProvider({
	slug,
	children,
}: Props) {
	const settings = await getServerTenantSettings(slug);
	const theme = settings?.appearance?.theme || "light"; // fallback

	return (
		<TenantUIClientProvider
			value={{
				theme: theme,
				maintenance: settings?.maintenance
					? {
							enable: settings.maintenance.enable ?? null,
							title: settings.maintenance.title || null,
							message: settings.maintenance.message || null,
							contactEmail: settings.maintenance.contactEmail || null,
							expectedReturn: settings.maintenance.expectedReturn || null,
						}
					: null,
				raw: settings || null,
			}}
		>
			<ThemeApplier theme={theme} />
			{children}
		</TenantUIClientProvider>
	);
}

async function getServerTenantSettings(
	slug?: string,
): Promise<MinimalTenantSettings | null> {
	const hdrs = await headers();
	const rawHost = hdrs.get("x-forwarded-host") || hdrs.get("host");
	const host = rawHost ? rawHost.split(",")[0].trim().split(":")[0] : undefined;
	const fetchFn = getCachedTenantSettings({ domain: host, slug });
	return fetchFn();
}
