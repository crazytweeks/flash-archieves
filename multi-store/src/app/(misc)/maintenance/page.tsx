import { MaintenanceBlockComponent } from "@/blocks/Maintenance/Component";
import configPromise from "@payload-config";
import { getPayload } from "payload";

// Simple maintenance page using tenant maintenance settings (first active tenant as fallback)
export default async function MaintenancePage() {
	const payload = await getPayload({ config: configPromise });
	// NOTE: Later we can drive this by domain / slug. For now, grab first active tenant with maintenance enabled.
	const { docs } = await payload.find({
		collection: "tenants",
		limit: 1,
		where: {
			and: [
				{ isActive: { equals: true } },
				{ "maintenance.enable": { equals: true } },
			],
		},
	});
	const t = docs[0] as (typeof docs)[number] | undefined;

	const title = t?.maintenance?.title ?? "We'll be back soon";
	const message =
		t?.maintenance?.message ?? "We're performing scheduled maintenance.";
	const contactEmail = t?.maintenance?.contactEmail;

	return (
		<main>
			<MaintenanceBlockComponent
				title={title}
				message={message}
				showContact={!!contactEmail}
				contactEmail={contactEmail ?? undefined}
			/>
		</main>
	);
}
