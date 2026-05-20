export interface TenantData {
	id: string;
	slug?: string | null;
	domain?: string | null;
	enableMultiHostRevalidation: boolean | null;
	connectedHosts:
		| {
				name: string;
				url: string;
				apiKey: string;
				enabled?: boolean | null;
				lastRevalidation?: string | null;
				id?: string | null;
		  }[]
		| null
		| undefined;
}

export interface SuggestionData {
	products: Array<{
		name: string;
		slug?: string | null | undefined;
	}>;
	categories: Array<{
		name: string;
		slug?: string | null | undefined;
	}>;
	brands: Array<{
		name: string;
		slug?: string | null | undefined;
	}>;
}

export interface RevalidationResult {
	success: boolean;
	message: string;
	localSuccess?: boolean;
	multiHostResults?: Array<{
		host: string;
		success: boolean;
		error?: string;
	}>;
}

export interface RevalidationRequest {
	tags?: string[];
	paths?: string[];
	tenantId?: string;
}
