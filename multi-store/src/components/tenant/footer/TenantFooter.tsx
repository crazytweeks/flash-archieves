import { draftMode } from "next/headers";
import { getPayload } from "payload";
import payloadConfig from "@/payload.config";
import { FullColumnsFooter, LessLinksFooter, SimpleFooter } from "./designs";

type LayoutParams = {
	slug: string;
};
type CompProps =
	| { params: Promise<LayoutParams>; slug?: string }
	| { params: Promise<LayoutParams>; slug: string };

const getFooter = async (slug: LayoutParams["slug"], draft = false) => {
	const payload = await getPayload({ config: payloadConfig });
	const tenantFooter = await payload.find({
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
			footer: true,
			siteName: true,
		},
		draft: draft,
	});

	return tenantFooter.docs[0];
};

const TenantFooter = async ({ params, slug }: CompProps) => {
	const tenantSlug = slug ?? (await params).slug;
	const { isEnabled } = await draftMode();

	const footerData = await getFooter(tenantSlug, isEnabled);

	if (!footerData) {
		return null;
	}

	const { footer, siteName } = footerData;

	if (!footer) {
		return null;
	}

	switch (footer.design) {
		case "lessLinks":
			return <LessLinksFooter footer={footer} />;
		case "fullColumns":
			return <FullColumnsFooter footer={footer} />;
		case "simple":
			return <SimpleFooter footer={footer} siteName={siteName} />;
		default:
			return null;
	}
};

export default TenantFooter;
