"use client";
import { Button } from "@heroui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useTenantUI } from "@/components/tenant/TenantUIClientProvider";

export function MaintenanceGate({ children }: { children: React.ReactNode }) {
	const { maintenance } = useTenantUI();
	const [dismissed, setDismissed] = useState(false);
	const show = !!maintenance?.enable && !dismissed;

	// Soft refresh lifecycle: re-fetch server components / cache via Next router
	const router = useRouter();
	const refresh = useCallback(() => {
		router.refresh();
	}, [router]);

	if (show && maintenance) {
		return (
			<div className="min-h-screen flex items-center justify-center p-6 text-center">
				<div className="mx-auto max-w-xl">
					<h1 className="text-3xl font-bold mb-4">
						{maintenance.title || "We'll be back soon"}
					</h1>
					<p className="text-muted-foreground mb-6 whitespace-pre-line">
						{maintenance.message || "We're performing scheduled maintenance."}
					</p>
					{maintenance.expectedReturn && (
						<p className="mb-4 text-sm text-muted-foreground">
							Expected return:{" "}
							{new Date(maintenance.expectedReturn).toLocaleString()}
						</p>
					)}
					{maintenance.contactEmail && (
						<p className="mb-6 text-sm">
							Contact:{" "}
							<a
								className="underline"
								href={`mailto:${maintenance.contactEmail}`}
							>
								{maintenance.contactEmail}
							</a>
						</p>
					)}
					<Button
						type="button"
						onPress={() => setDismissed(true)}
						className="inline-flex items-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
					>
						Dismiss (temporary)
					</Button>
					<Button variant="light" onPress={refresh} className="ml-2 text-sm">
						Refresh
					</Button>
					<div className="mt-8 text-xs text-muted-foreground">
						<Link href="/misc/maintenance" className="underline">
							Full maintenance page
						</Link>
					</div>
				</div>
			</div>
		);
	}

	return <>{children}</>;
}
