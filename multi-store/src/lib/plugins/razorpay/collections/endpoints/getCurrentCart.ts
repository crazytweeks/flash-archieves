/**
 * GET /api/shopping-cart/current
 * Get active cart by user ID (authenticated) or session ID (guest)
 */

import type { PaginatedDocs, PayloadHandler } from "payload";
import type { ShoppingCart } from "@/payload-types";
import { getTenantFromRequest } from "../../utils/tenantResolver";
import { getCurrentUser } from "../../utils/userUtils";

export const getCurrentCart: PayloadHandler = async (req) => {
	try {
		// Extract tenant from request host
		const tenant = await getTenantFromRequest(req);
		if (!tenant) {
			return Response.json(
				{ success: false, error: "Invalid tenant" },
				{ status: 403 },
			);
		}

		// Check if user is authenticated
		const user = getCurrentUser(req);

		let carts: PaginatedDocs<ShoppingCart>;

		if (user) {
			// Authenticated user - find by user ID
			carts = await req.payload.find({
				collection: "shopping-cart",
				where: {
					user: {
						equals: user.id,
					},
					status: {
						equals: "active",
					},
				},
				limit: 1,
			});
		} else {
			// Guest user - find by session ID
			const sessionId = req.query?.sessionId;

			if (!sessionId) {
				return Response.json(
					{ success: false, error: "Session ID is required for guest users" },
					{ status: 400 },
				);
			}

			carts = await req.payload.find({
				collection: "shopping-cart",
				where: {
					sessionId: {
						equals: sessionId,
					},
					status: {
						equals: "active",
					},
				},
				limit: 1,
			});
		}

		if (carts.docs.length === 0) {
			return Response.json(
				{ success: false, error: "Cart not found" },
				{ status: 404 },
			);
		}

		return Response.json({
			success: true,
			cart: carts.docs[0],
		});
	} catch (error) {
		console.error("Get cart error:", error);
		return Response.json(
			{ success: false, error: "Internal server error" },
			{ status: 500 },
		);
	}
};
