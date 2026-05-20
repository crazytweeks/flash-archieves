import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import type { CollectionSlug, PayloadRequest, TypedUser } from "payload";
import { getPayload } from "@/lib/payload";
import type { Page } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";

export async function GET(req: NextRequest): Promise<Response> {
	const payload = await getPayload();
	const { searchParams } = new URL(req.url);
	const path = searchParams.get("path");
	const collection = searchParams.get("collection") as CollectionSlug;
	const slug = searchParams.get("slug");
	const tenantId = searchParams.get("tenant");
	const previewSecret = searchParams.get("previewSecret");

	if (previewSecret !== process.env.PREVIEW_SECRET) {
		return new Response(
			"You are not allowed to preview this page: Secret is invalid",
			{
				status: 403,
			},
		);
	} else {
		if (!path) {
			return new Response("No path provided", { status: 404 });
		}

		if (!collection) {
			return new Response("No path provided", { status: 404 });
		}

		if (!slug) {
			return new Response("No path provided", { status: 404 });
		}

		if (!path.startsWith("/")) {
			return new Response(
				"This endpoint can only be used for internal previews",
				{ status: 500 },
			);
		}

		let user: TypedUser | null | unknown = null;

		try {
			user = await payload.auth({
				req: req as unknown as PayloadRequest,
				headers: req.headers,
			});
		} catch (error) {
			payload.logger.error(
				{ err: error },
				"Error verifying token for live preview",
			);
			return new Response("You are not allowed to preview this page", {
				status: 403,
			});
		}

		const draft = await draftMode();

		// You can add additional checks here to see if the user is allowed to preview this page
		if (!user) {
			draft.disable();
			return new Response(
				"You are not allowed to preview this page: User is invalid",
				{
					status: 403,
				},
			);
		}

		const docs = await payload.find({
			collection,
			draft: true,
			limit: 1,
			// pagination: false reduces overhead if you don't need totalDocs
			pagination: false,
			depth: 3,
			where: {
				slug: {
					equals: slug,
				},
				tenant: {
					equals: tenantId,
				},
			},
			select: {
				slug: true,
				tenant: true,
			},
			overrideAccess: true,
		});

		if (!docs.docs.length) {
			return new Response("Document not found", { status: 404 });
		}

		const pageDoc = docs.docs[0] as Page;
		const tenantSlug = extractObject(pageDoc?.tenant)?.slug ?? "default";

		const prevPath = `/dev/${tenantSlug}/${slug}`;
		draft.enable();
		redirect(prevPath);
	}
}
