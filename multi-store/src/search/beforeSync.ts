// Ensure search docs include tenant for multi-tenant setups
/* eslint-disable @typescript-eslint/no-explicit-any */
type BeforeSyncArgs = {
	originalDoc?: Record<string, unknown>;
	searchDoc?: Record<string, unknown>;
	req?: { context?: Record<string, unknown> };
};

export function beforeSyncWithSearch(
	args?: BeforeSyncArgs,
): Record<string, unknown> {
	const { originalDoc, searchDoc, req } = args || {};
	// Allow disabling sync during seeds if needed
	if (req?.context?.disableSearchSync)
		return (searchDoc as Record<string, unknown>) || {};

	const tenant = (originalDoc as any)?.tenant;
	if (tenant) {
		(searchDoc as any).tenant =
			typeof tenant === "object" ? (tenant as any).id : tenant;
	}
	return (searchDoc as Record<string, unknown>) || {};
}
