import { draftMode } from "next/headers";
import { getPayload } from "payload";
import { Suspense } from "react";
import payloadConfig from "@/payload.config";
import HeaderAccount from "./account/HeaderAccount";
import { MinimalHeader, ModernHeader, SimpleHeader } from "./designs";
import { TWBlocksHeader } from "./designs/twblocks";

type LayoutParams = {
	slug: string;
};

type CompProps =
	| { params: Promise<LayoutParams>; slug?: string }
	| { params: Promise<LayoutParams>; slug: string };

const getHeader = async (slug: LayoutParams["slug"], draft = false) => {
	const payload = await getPayload({ config: payloadConfig });
	const tenantHeader = await payload.find({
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
		draft: draft,
		select: {
			header: true,
			siteLogo: true,
			siteName: true,
		},
	});

	return tenantHeader.docs[0];
};

const TenantHeader = async ({ params, slug }: CompProps) => {
	const tenantSlug = slug ?? (await params).slug;
	const { isEnabled } = await draftMode();

	const headerData = await getHeader(tenantSlug, isEnabled);

	// Handle case where no tenant is found
	if (!headerData) {
		return null;
	}

	const { header, siteLogo, siteName } = headerData;

	// Handle case where header configuration is missing
	if (!header) {
		return null;
	}

	switch (header.design) {
		case "minimal":
			return <MinimalHeader header={header} siteName={siteName} />;
		case "modern":
			return (
				<ModernHeader
					header={header}
					siteLogo={siteLogo}
					siteName={siteName}
					accountComponent={
						<Suspense key={`header-account-suspense`} fallback={null}>
							<HeaderAccount key={`header-account`} />
						</Suspense>
					}
				/>
			);
		case "simple":
			return (
				<SimpleHeader header={header} siteLogo={siteLogo} siteName={siteName} />
			);
		// @ts-expect-error - twblocks design not yet added to Payload CMS config
		case "twblocks":
			return (
				<TWBlocksHeader
					header={header}
					siteLogo={siteLogo}
					siteName={siteName}
				/>
			);
		default:
			return null;
	}
};
export default TenantHeader;
