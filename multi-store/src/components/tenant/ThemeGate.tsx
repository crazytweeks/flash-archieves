"use client";
import { useTheme } from "next-themes";
import { useEffect, useLayoutEffect, useRef } from "react";

interface TenantSettingsResponse {
	theme: string | null;
}
interface ThemeGateProps {
	children: React.ReactNode;
	slug?: string;
}

const storageKey = (host: string, slug?: string) =>
	`tenant-theme:${slug || host}`;

export function ThemeGate({ children, slug }: ThemeGateProps) {
	const { setTheme } = useTheme();
	const appliedRef = useRef(false);

	useLayoutEffect(() => {
		try {
			const host = window.location.hostname;
			const key = storageKey(host, slug);
			const cached = localStorage.getItem(key);
			if (cached) {
				setTheme(cached);
				appliedRef.current = true;
			}
		} catch {
			/* ignore */
		}
	}, [slug, setTheme]);

	useEffect(() => {
		const host = window.location.hostname;
		const url = slug
			? `/api/tenant-settings?slug=${encodeURIComponent(slug)}`
			: "/api/tenant-settings"; // domain auto-resolved server-side
		fetch(url, { cache: "no-store" })
			.then((r) => (r.ok ? r.json() : Promise.reject()))
			.then((data: TenantSettingsResponse) => {
				if (data.theme) {
					setTheme(data.theme);
					try {
						localStorage.setItem(storageKey(host, slug), data.theme);
					} catch {
						/* ignore */
					}
				}
			})
			.catch(() => {
				/* silent */
			});
	}, [slug, setTheme]);

	return <>{children}</>;
}
