import { multiHostRevalidator } from "@/lib/multiHostRevalidator";
import type { Tenant } from "@/payload-types";
import payloadConfig from "@/payload.config";
import { getPayload } from "payload";

/**
 * Load connected hosts configuration from tenant settings
 */
export async function loadConnectedHosts(tenantId?: string): Promise<void> {
	try {
		const payload = await getPayload({ config: payloadConfig });

		// If specific tenant ID is provided, load only that tenant's hosts
		if (tenantId) {
			const tenant = await payload.findByID({
				collection: "tenants",
				id: tenantId,
			});

			if (tenant?.enableMultiHostRevalidation && tenant?.connectedHosts) {
				const hosts = tenant.connectedHosts
					.filter((host) => host?.url && host?.apiKey)
					.map((host) => ({
						url: host.url?.replace(/\/$/, "") || "", // Remove trailing slash
						apiKey: host.apiKey || "",
						enabled: host.enabled !== false,
					}));

				multiHostRevalidator.setHosts(hosts);
				console.log(
					`🔗 Loaded ${hosts.length} connected hosts for tenant: ${tenant.name || tenantId}`,
				);
				return;
			}
		}

		// Load all tenants with multi-host revalidation enabled
		const tenants = await payload.find({
			collection: "tenants",
			where: {
				enableMultiHostRevalidation: {
					equals: true,
				},
			},
		});

		const allHosts: Array<{
			url: string;
			apiKey: string;
			enabled: boolean;
		}> = [];

		for (const tenant of tenants.docs as Tenant[]) {
			if (tenant.connectedHosts) {
				const hosts = tenant.connectedHosts
					.filter((host) => host?.url && host?.apiKey)
					.map((host) => ({
						url: host.url?.replace(/\/$/, "") || "", // Remove trailing slash
						apiKey: host.apiKey || "",
						enabled: host.enabled !== false,
					}));

				allHosts.push(...hosts);
			}
		}

		// Remove duplicates based on URL
		const uniqueHosts = allHosts.filter(
			(host, index, self) =>
				index === self.findIndex((h) => h.url === host.url),
		);

		multiHostRevalidator.setHosts(uniqueHosts);
		console.log(
			`🔗 Loaded ${uniqueHosts.length} unique connected hosts from ${tenants.docs.length} tenants`,
		);
	} catch (error) {
		console.error("❌ Error loading connected hosts:", error);
		// Set empty hosts array to prevent errors
		multiHostRevalidator.setHosts([]);
	}
}

/**
 * Update last revalidation timestamp for a specific host
 */
export async function updateHostRevalidationTimestamp(
	tenantId: string,
	hostUrl: string,
): Promise<void> {
	try {
		const payload = await getPayload({ config: payloadConfig });

		const tenant = await payload.findByID({
			collection: "tenants",
			id: tenantId,
		});

		if (!tenant?.connectedHosts) return;

		const updatedHosts = tenant.connectedHosts.map((host) => {
			if (host?.url === hostUrl) {
				return {
					...host,
					lastRevalidation: new Date().toISOString(),
				};
			}
			return host;
		});

		await payload.update({
			collection: "tenants",
			id: tenantId,
			data: {
				connectedHosts: updatedHosts,
			},
		});

		console.log(`✅ Updated revalidation timestamp for host: ${hostUrl}`);
	} catch (error) {
		console.error(
			`❌ Error updating revalidation timestamp for host ${hostUrl}:`,
			error,
		);
	}
}
