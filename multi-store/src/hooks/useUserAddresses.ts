"use client";

import { useEffect, useState } from "react";
import type { Address } from "@/payload-types";

interface UseUserAddressesReturn {
	addresses: Address[];
	defaultAddress: Address | null;
	isLoading: boolean;
	error: string | null;
	refetch: () => Promise<void>;
}

/**
 * Hook to fetch current user's addresses
 * Fetches from /api/users/me first to get user ID, then fetches addresses
 */
export function useUserAddresses(): UseUserAddressesReturn {
	const [addresses, setAddresses] = useState<Address[]>([]);
	const [defaultAddress, setDefaultAddress] = useState<Address | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const fetchAddresses = async () => {
		setIsLoading(true);
		setError(null);

		try {
			// First, get current user
			const userRes = await fetch("/api/users/me", {
				credentials: "include",
			});

			if (!userRes.ok) {
				throw new Error("User not authenticated");
			}

			const userData = await userRes.json();
			const userId = userData.user?.id;

			if (!userId) {
				throw new Error("User ID not found");
			}

			// Fetch addresses with full depth for relationships
			const response = await fetch(
				`/api/addresses?where[user][equals]=${userId}&limit=100&depth=2`,
				{
					credentials: "include",
				},
			);

			if (!response.ok) {
				throw new Error("Failed to fetch addresses");
			}

			const data = await response.json();
			const userAddresses = data.docs || [];

			setAddresses(userAddresses);

			// Find default address
			const defaultAddr = userAddresses.find((addr: Address) => addr.isDefault);
			setDefaultAddress(defaultAddr || userAddresses[0] || null);
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Failed to fetch addresses";
			setError(errorMessage);
			console.error("Error fetching addresses:", err);
		} finally {
			setIsLoading(false);
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: fetchAddresses should only run once on mount
	useEffect(() => {
		fetchAddresses();
	}, []);

	return {
		addresses,
		defaultAddress,
		isLoading,
		error,
		refetch: fetchAddresses,
	};
}
