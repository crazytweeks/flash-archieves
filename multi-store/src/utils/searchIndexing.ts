import payload from "payload";

type RefLike =
	| { id?: string | number; slug?: string }
	| string
	| null
	| undefined;

function normaliseIdOrSlug(v: RefLike): string | undefined {
	if (!v) return undefined;
	if (typeof v === "string") return v;
	if (typeof v === "object")
		return v.slug || (v.id != null ? String(v.id) : undefined);
	return undefined;
}

interface FacetSource {
	status?: string;
	_status?: string;
	categories?: RefLike[];
	tags?: RefLike[];
	publishedAt?: string;
	updatedAt?: string;
	createdAt?: string;
}

function buildFacets(doc: FacetSource) {
	const status = doc.status || doc._status;
	const categoriesRaw = Array.isArray(doc.categories)
		? (doc.categories as RefLike[])
		: [];
	const tagsRaw = Array.isArray(doc.tags) ? (doc.tags as RefLike[]) : [];
	const categories = categoriesRaw.map(normaliseIdOrSlug).filter(Boolean);
	const tags = tagsRaw.map(normaliseIdOrSlug).filter(Boolean);
	return {
		status,
		...(categories.length ? { categories } : {}),
		...(tags.length ? { tags } : {}),
	};
}

interface IndexOptions {
	remove?: boolean;
}

type MinimalDoc = {
	id?: string | number;
	title?: string;
	name?: string;
	slug?: string;
	excerpt?: string;
	description?: string;
	meta?: { description?: string };
	status?: string;
	_status?: string;
	tenant?: string | number | { id?: string | number };
};

export async function enqueueSearchIndex(
	docType: string,
	doc: MinimalDoc,
	opts: IndexOptions = {},
) {
	try {
		const tenantRaw =
			doc?.tenant && typeof doc.tenant === "object"
				? doc.tenant.id
				: doc?.tenant;
		const tenant = tenantRaw ? String(tenantRaw) : undefined;
		if (!tenant || !doc?.id) return;
		const refId = String(doc.id);
		interface Eq {
			equals: string;
		}
		type Clause = Record<string, Eq>;
		const whereClause: Clause = {
			tenant: { equals: tenant },
			docType: { equals: docType },
			refId: { equals: refId },
		};
		if (opts.remove) {
			await payload.delete({ collection: "search-index", where: whereClause });
			return;
		}
		const existing = await payload.find({
			collection: "search-index",
			where: whereClause,
			limit: 1,
		});
		const record = {
			tenant,
			docType,
			refId,
			title: doc.title || doc.name || "",
			slug: doc.slug || "",
			body: doc.excerpt || doc.meta?.description || doc.description || "",
			facets: buildFacets(doc),
			published: doc._status
				? doc._status === "published"
				: doc.status
					? doc.status === "published"
					: true,
			publishedAt: (doc as FacetSource)?.publishedAt || undefined,
			updatedAtSource:
				(doc as FacetSource)?.updatedAt ||
				(doc as FacetSource)?.createdAt ||
				undefined,
		};
		if (existing.docs[0]) {
			await payload.update({
				collection: "search-index",
				id: existing.docs[0].id,
				data: record,
			});
		} else {
			await payload.create({ collection: "search-index", data: record });
		}
	} catch {
		// silent fail to avoid blocking writes
	}
}
