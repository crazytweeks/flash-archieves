"use client";
import { useEffect, useMemo, useState } from "react";
import type { Tenant } from "@/payload-types";
import { TENANT_STATIC_MANIFEST } from "../../tenant/staticManifest";
import type { TenantUIContextValue } from "./TenantSettingsProvider";
import TenantUIClientProvider from "./TenantUIClientProvider";
import ThemeApplier from "./ThemeApplier";

type NormalizedNavItem = {
	label: string;
	url: string;
	external?: boolean | null;
	target?: "_self" | "_blank" | null;
};

const EMPTY: TenantUIContextValue = {
	theme: null,
	maintenance: null,
	raw: null,
};

interface HydratorProps {
	children?: React.ReactNode;
	fetchPath?: string;
	preferStatic?: boolean;
}

export default function TenantSettingsHydrator({
	children,
	fetchPath = "/api/tenant-settings",
	preferStatic = true,
}: HydratorProps) {
	const [value, setValue] = useState<TenantUIContextValue>(EMPTY);
	const host =
		typeof window !== "undefined"
			? window.location.host.split(":")[0]
			: undefined;

	const staticEntry = useMemo(() => {
		if (!host) return undefined;
		return TENANT_STATIC_MANIFEST[host];
	}, [host]);

	useEffect(() => {
		if (staticEntry) {
			const normMaintenance = staticEntry.maintenance
				? {
						enable: staticEntry.maintenance.enable ?? null,
						title: staticEntry.maintenance.title || null,
						message: staticEntry.maintenance.message || null,
						contactEmail: staticEntry.maintenance.contactEmail || null,
						expectedReturn: staticEntry.maintenance.expectedReturn || null,
					}
				: undefined;
			setValue(
				(prev): TenantUIContextValue => ({
					theme: staticEntry.appearance?.theme || prev.theme,
					maintenance: normMaintenance ?? prev.maintenance ?? null,
					raw: {
						id: staticEntry.domain || staticEntry.slug || host || "static",
						slug: staticEntry.slug || undefined,
						domain: staticEntry.domain || undefined,
						appearance: staticEntry.appearance
							? {
									theme: staticEntry.appearance.theme as NonNullable<
										Tenant["appearance"]
									>["theme"],
								}
							: undefined,
						maintenance: staticEntry.maintenance || undefined,
					},
				}),
			);
		}
	}, [staticEntry, host]);

	// useEffect(() => {
	// 	let cancelled = false;
	// 	if (preferStatic && staticEntry) return; // skip fetch
	// 	if (!host) return;
	// 	(async () => {
	// 		try {
	// 			const res: any = await fetch(fetchPath, { cache: "no-store" });
	// 			if (!res.ok) return;
	// 			const data = await res.json();
	// 			if (cancelled) return;

	// 			setValue({
	// 				theme: data.theme || null,
	// 				maintenance: data.maintenance || null,
	// 				raw: data.raw || null, // Use the raw field from API response
	// 			});
	// 		} catch (e) {
	// 			if (process.env.NODE_ENV !== "production")
	// 				console.warn("tenant hydration fetch failed", e);
	// 		}
	// 	})();
	// 	return () => {
	// 		cancelled = true;
	// 	};
	// }, [host, fetchPath, staticEntry, preferStatic]);

	return (
		<TenantUIClientProvider value={value}>
			<ThemeApplier theme={(value.theme as string) || "light"} />
			{children}
		</TenantUIClientProvider>
	);
}
