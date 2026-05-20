import payload from "payload";

export interface SearchParams {
	tenant: string;
	term?: string;
	docTypes?: string[]; // e.g. ["page","product"]
	facets?: {
		status?: string[];
		categories?: string[];
		tags?: string[];
	};
	page?: number; // 1-based
	limit?: number; // default 20
	publishedOnly?: boolean;
}

export interface SearchResult<T = unknown> {
	results: T[];
	page: number;
	totalPages: number;
	totalDocs: number;
}

// Lightweight internal search (Payload where + simple like OR). Not full-text; for small datasets.
export async function searchIndex(params: SearchParams): Promise<SearchResult> {
	const {
		tenant,
		term,
		docTypes,
		facets,
		page = 1,
		limit = 20,
		publishedOnly = true,
	} = params;

	interface Clause {
		[k: string]: unknown;
	}
	const and: Clause[] = [{ tenant: { equals: tenant } }];

	if (publishedOnly) and.push({ published: { equals: true } });

	if (term) {
		and.push({
			or: [
				{ title: { like: term } },
				{ body: { like: term } },
				{ slug: { like: term } },
			],
		});
	}

	if (docTypes?.length) {
		if (docTypes.length === 1) and.push({ docType: { equals: docTypes[0] } });
		else and.push({ or: docTypes.map((d) => ({ docType: { equals: d } })) });
	}

	if (facets?.status?.length) {
		and.push({ "facets.status": { in: facets.status } });
	}
	if (facets?.categories?.length) {
		and.push({ "facets.categories": { in: facets.categories } });
	}
	if (facets?.tags?.length) {
		and.push({ "facets.tags": { in: facets.tags } });
	}

	const where = and.length === 1 ? and[0] : { and };

	// Payload's Where type is complex; define minimal structural type.
	type WhereLike =
		| Record<string, unknown>
		| { and?: WhereLike[]; or?: WhereLike[] };
	const whereTyped = where as WhereLike;
	interface FindArgs {
		collection: string;
		page: number;
		limit: number;
		where: WhereLike;
		sort?: string;
	}
	const args: FindArgs = {
		collection: "search-index",
		page,
		limit,
		where: whereTyped,
		sort: "-publishedAt,-updatedAtSource,-syncedAt",
	};
	interface FindResult {
		docs: unknown[];
		page?: number;
		totalPages?: number;
		totalDocs?: number;
	}
	const res = await (
		payload as unknown as { find(a: FindArgs): Promise<FindResult> }
	).find(args);

	return {
		results: res.docs,
		page: res.page || page,
		totalPages: res.totalPages || 1,
		totalDocs: res.totalDocs || res.docs.length,
	};
}

// Convenience single-call function
export async function simpleSearch(tenant: string, term: string) {
	return searchIndex({ tenant, term, limit: 10 });
}
