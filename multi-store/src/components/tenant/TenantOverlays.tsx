import { OverlayRenderer } from "@/components/overlays/OverlayRenderer";
import payloadConfig from "@/payload.config";
import { draftMode } from "next/headers";
import { getPayload } from "payload";

type LayoutParams = {
	slug: string;
};
type CompProps =
	| { params: Promise<LayoutParams>; slug?: string }
	| { params: Promise<LayoutParams>; slug: string };

const getOverlay = async (slug: LayoutParams["slug"], draft = false) => {
	const payload = await getPayload({ config: payloadConfig });
	const tenantOverlays = await payload.find({
		collection: "tenants",
		where: {
			and: [
				{
					isActive: {
						equals: true,
					},
				},
			],
			or: [
				{
					slug: {
						equals: slug,
					},
				},
				{
					domain: {
						equals: slug,
					},
				},
			],
		},
		limit: 1,
		select: {
			overlays: true,
		},
		draft: draft,
	});

	return tenantOverlays?.docs?.[0] || null;
};

const TenantOverlays = async ({ params, slug }: CompProps) => {
	const tenantSlug = slug ?? (await params).slug;
	const { isEnabled } = await draftMode();
	// Fetch tenant by slug

	const { overlays } = (await getOverlay(tenantSlug, isEnabled)) ?? {
		overlays: null,
	};

	if (!overlays || !overlays?.enabled) return null;

	return <OverlayRenderer overlays={overlays.overlayBlocks} />;
};

export { TenantOverlays };
