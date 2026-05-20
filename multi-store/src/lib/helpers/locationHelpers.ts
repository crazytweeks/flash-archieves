/**
 * Location Helper Functions
 *
 * Functions to fetch countries, states, and cities from Payload CMS
 * with proper filtering and autocomplete support.
 */

export interface Country {
	id: string;
	name: string;
	code: string;
}

export interface State {
	id: string;
	name: string;
	code: string;
	country: string | Country;
}

export interface City {
	id: string;
	name: string;
	state: string | State;
	country: string | Country;
}

/**
 * Fetch all countries
 */
export async function fetchCountries(searchQuery?: string): Promise<Country[]> {
	try {
		const params = new URLSearchParams({
			limit: "100",
			sort: "name",
		});

		if (searchQuery) {
			params.append("where[name][contains]", searchQuery);
		}

		const res = await fetch(`/api/countries?${params.toString()}`, {
			credentials: "include",
			cache: "no-store",
		});

		if (!res.ok) {
			throw new Error(`Failed to fetch countries: ${res.status}`);
		}

		const data = await res.json();
		return data.docs || [];
	} catch (error) {
		console.error("Error fetching countries:", error);
		return [];
	}
}

/**
 * Fetch states filtered by country
 */
export async function fetchStates(
	countryId: string,
	searchQuery?: string,
): Promise<State[]> {
	try {
		const params = new URLSearchParams({
			limit: "100",
			sort: "name",
			"where[country][equals]": countryId,
		});

		if (searchQuery) {
			params.append("where[name][contains]", searchQuery);
		}

		const res = await fetch(`/api/states?${params.toString()}`, {
			credentials: "include",
			cache: "no-store",
		});

		if (!res.ok) {
			throw new Error(`Failed to fetch states: ${res.status}`);
		}

		const data = await res.json();
		return data.docs || [];
	} catch (error) {
		console.error("Error fetching states:", error);
		return [];
	}
}

/**
 * Fetch cities filtered by country and/or state
 */
export async function fetchCities(
	countryId: string,
	stateId?: string,
	searchQuery?: string,
): Promise<City[]> {
	try {
		const params = new URLSearchParams({
			limit: "100",
			sort: "name",
			"where[country][equals]": countryId,
		});

		if (stateId) {
			params.append("where[state][equals]", stateId);
		}

		if (searchQuery) {
			params.append("where[name][contains]", searchQuery);
		}

		const res = await fetch(`/api/cities?${params.toString()}`, {
			credentials: "include",
			cache: "no-store",
		});

		if (!res.ok) {
			throw new Error(`Failed to fetch cities: ${res.status}`);
		}

		const data = await res.json();
		return data.docs || [];
	} catch (error) {
		console.error("Error fetching cities:", error);
		return [];
	}
}

/**
 * Get country by ID
 */
export async function getCountryById(id: string): Promise<Country | null> {
	try {
		const res = await fetch(`/api/countries/${id}`, {
			credentials: "include",
			cache: "no-store",
		});

		if (!res.ok) {
			return null;
		}

		return await res.json();
	} catch (error) {
		console.error("Error fetching country:", error);
		return null;
	}
}

/**
 * Get state by ID
 */
export async function getStateById(id: string): Promise<State | null> {
	try {
		const res = await fetch(`/api/states/${id}`, {
			credentials: "include",
			cache: "no-store",
		});

		if (!res.ok) {
			return null;
		}

		return await res.json();
	} catch (error) {
		console.error("Error fetching state:", error);
		return null;
	}
}

/**
 * Get city by ID
 */
export async function getCityById(id: string): Promise<City | null> {
	try {
		const res = await fetch(`/api/cities/${id}`, {
			credentials: "include",
			cache: "no-store",
		});

		if (!res.ok) {
			return null;
		}

		return await res.json();
	} catch (error) {
		console.error("Error fetching city:", error);
		return null;
	}
}
