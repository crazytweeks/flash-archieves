"use client";

import { Chip } from "@heroui/chip";
import { CheckCircle, Globe, Server, XCircle } from "lucide-react";
import type { TenantData } from "../types";

interface MultiHostStatusProps {
	tenantData: TenantData;
}

export const MultiHostStatus = ({ tenantData }: MultiHostStatusProps) => {
	if (!tenantData.enableMultiHostRevalidation) {
		return (
			<div className="flex items-center gap-3 text-muted-foreground">
				<Server className="w-5 h-5" />
				<div>
					<p className="font-medium">Local Revalidation Only</p>
					<p className="text-sm">
						Cache invalidation will only affect this deployment. Enable
						multi-host revalidation in tenant settings to sync across
						deployments.
					</p>
				</div>
			</div>
		);
	}

	const enabledHosts =
		tenantData.connectedHosts?.filter((host) => host.enabled) || [];

	if (enabledHosts.length === 0) {
		return (
			<div className="flex items-center gap-3 text-warning">
				<Globe className="w-5 h-5" />
				<div>
					<p className="font-medium">
						Multi-Host Enabled but No Hosts Configured
					</p>
					<p className="text-sm text-muted-foreground">
						Add connected hosts in tenant settings to enable cross-deployment
						cache invalidation.
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center gap-3 text-success">
				<Globe className="w-5 h-5" />
				<div>
					<p className="font-medium">Multi-Host Revalidation Enabled</p>
					<p className="text-sm text-muted-foreground">
						Cache invalidation will be sent to {enabledHosts.length} connected
						host{enabledHosts.length !== 1 ? "s" : ""}
					</p>
				</div>
			</div>

			<div className="grid gap-2">
				<h4 className="text-sm font-medium text-foreground">
					Connected Hosts:
				</h4>
				<div className="grid gap-2">
					{tenantData.connectedHosts?.map((host) => (
						<div
							key={`${host.name}-${host.url}`}
							className="flex items-center justify-between p-3 rounded-lg border bg-card"
						>
							<div className="flex items-center gap-3">
								{host.enabled ? (
									<CheckCircle className="w-4 h-4 text-success" />
								) : (
									<XCircle className="w-4 h-4 text-default-400" />
								)}
								<div>
									<p className="font-medium text-sm">{host.name}</p>
									<p className="text-xs text-muted-foreground">{host.url}</p>
								</div>
							</div>
							<Chip
								size="sm"
								color={host.enabled ? "success" : "default"}
								variant="flat"
							>
								{host.enabled ? "Active" : "Disabled"}
							</Chip>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};
