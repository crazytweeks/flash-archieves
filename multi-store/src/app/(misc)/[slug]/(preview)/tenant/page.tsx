import { LivePreviewListener } from "@repo/providers";
import { draftMode } from "next/headers";
import TenantFooter from "@/components/tenant/footer/TenantFooter";
import TenantHeader from "@/components/tenant/header/TenantHeader";

type Args = {
	params: Promise<{
		slug: string;
	}>;
};

const TenantPreviewPage = async ({ params }: Args) => {
	const { isEnabled: draft } = await draftMode();
	const { slug: tenantSlug } = await params;

	return (
		<div>
			<LivePreviewListener />

			<TenantHeader params={params} slug={tenantSlug} />

			<h1>Tenant Preview Page</h1>
			<p>Tenant Slug: {tenantSlug}</p>
			<p>Draft Mode: {draft ? "Enabled" : "Disabled"}</p>

			<TenantFooter params={params} slug={tenantSlug} />
		</div>
	);
};

export default TenantPreviewPage;
