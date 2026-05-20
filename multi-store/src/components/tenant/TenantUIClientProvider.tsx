"use client";
import React from "react";
import type { TenantUIContextValue } from "./TenantSettingsProvider";

// Export re-exports to aid any barrel resolution quirks
export type { TenantUIContextValue } from "./TenantSettingsProvider";

export const TenantUIContext = React.createContext<
	TenantUIContextValue | undefined
>(undefined);

export function useTenantUI(): TenantUIContextValue {
	const ctx = React.useContext(TenantUIContext);
	if (!ctx)
		throw new Error("useTenantUI must be used within <TenantSettingsProvider>");
	return ctx;
}

export default function TenantUIClientProvider({
	value,
	children,
}: {
	value: TenantUIContextValue;
	children?: React.ReactNode;
}) {
	return (
		<TenantUIContext.Provider value={value}>
			{children}
		</TenantUIContext.Provider>
	);
}
