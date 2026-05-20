"use client";

/* eslint-disable react-hooks/exhaustive-deps */

import { addToast } from "@heroui/toast";
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from "react";
import { CartMigrationDialog } from "@/components/cart/CartMigrationDialog";
import type { ShoppingCart, User } from "@/payload-types";

// Cart item interface for frontend use
export interface CartItem {
	id: string;
	productId: string;
	productName: string;
	productSlug: string;
	quantity: number;
	unitPrice: number;
	totalPrice: number;
	currency: string;
	productImage?: {
		url: string;
		alt?: string;
	};
	notes?: string;
}

// Cart context interface
interface CartContextType {
	// Cart state
	cart: CartItem[];
	isLoading: boolean;
	error: string | null;
	cartCount: number;
	cartTotal: number;
	cartId: string | null;

	// User state
	currentUser: User | null;
	isUserLoading: boolean;

	// Cart actions
	addToCart: (productId: string, quantity: number) => Promise<boolean>;
	removeFromCart: (itemId: string) => Promise<boolean>;
	updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
	clearCart: () => Promise<boolean>;
	refreshCart: () => Promise<void>;

	// Cart UI state
	isCartOpen: boolean;
	openCart: () => void;
	closeCart: () => void;
	toggleCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function useCart() {
	const context = useContext(CartContext);
	if (!context) {
		throw new Error("useCart must be used within a CartProvider");
	}
	return context;
}

interface CartProviderProps {
	children: ReactNode;
	tenantSlug: string;
}

export function CartProvider({ children, tenantSlug }: CartProviderProps) {
	const [cart, setCart] = useState<CartItem[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [cartId, setCartId] = useState<string | null>(null);
	const [isCartOpen, setIsCartOpen] = useState(false);

	// User state
	const [currentUser, setCurrentUser] = useState<User | null>(null);
	const [isUserLoading, setIsUserLoading] = useState(true);

	// Migration state
	const [showMigrationDialog, setShowMigrationDialog] = useState(false);
	const [guestCartItemCount, setGuestCartItemCount] = useState(0);

	// Computed values
	const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
	const cartTotal = cart.reduce((total, item) => total + item.totalPrice, 0);

	// Fetch current user
	const fetchCurrentUser = async () => {
		setIsUserLoading(true);
		try {
			const response = await fetch("/api/users/me", {
				credentials: "include",
			});

			if (response.ok) {
				const data = await response.json();
				setCurrentUser(data.user || null);
			} else {
				setCurrentUser(null);
			}
		} catch (error) {
			console.error("Error fetching current user:", error);
			setCurrentUser(null);
		} finally {
			setIsUserLoading(false);
		}
	};

	// Get or create session cart ID (only for guests)
	const getCartSessionId = (): string | null => {
		// If user is authenticated, don't use sessionId
		if (currentUser) {
			return null;
		}

		const sessionKey = `cart_session_${tenantSlug}`;
		let sessionId = localStorage.getItem(sessionKey);

		if (!sessionId) {
			sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
			localStorage.setItem(sessionKey, sessionId);
		}

		return sessionId;
	};

	// Transform shopping cart data to frontend format
	const transformCartData = (cartData: ShoppingCart): CartItem[] => {
		if (!cartData.items) return [];

		return cartData.items.map((item) => {
			const product = typeof item.product === "object" ? item.product : null;
			const productName =
				item.productSnapshot?.name || product?.name || "Unknown Product";
			const productSlug = product?.slug || "";
			const unitPrice = item.unitPrice || item.productSnapshot?.price || 0;
			const totalPrice = unitPrice * item.quantity;
			const currency = cartData.currency || "INR";

			// Get product image
			let productImage: { url: string; alt?: string } | undefined;
			if (
				product?.media &&
				Array.isArray(product.media) &&
				product.media.length > 0
			) {
				const media = product.media[0];
				if (typeof media === "object" && media.url) {
					productImage = {
						url: media.url,
						alt: media.alt || productName,
					};
				}
			}

			return {
				id: item.id || Math.random().toString(36).substr(2, 9),
				productId:
					typeof item.product === "string" ? item.product : product?.id || "",
				productName,
				productSlug,
				quantity: item.quantity,
				unitPrice,
				totalPrice,
				currency,
				productImage,
				notes: item.notes || undefined,
			};
		});
	};

	// API call wrapper with error handling
	const apiCall = async (
		url: string,
		options: RequestInit = {},
	): Promise<{ success: boolean; cart?: ShoppingCart; error?: string }> => {
		setError(null);

		try {
			const response = await fetch(url, {
				headers: {
					"Content-Type": "application/json",
					...options.headers,
				},
				...options,
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || `HTTP ${response.status}`);
			}

			return data;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "An error occurred";
			setError(errorMessage);
			console.error("Cart API error:", err);
			throw err;
		}
	};

	// Fetch cart from API
	// biome-ignore lint/correctness/useExhaustiveDependencies: The dependency is tenantSlug which is stable
	const refreshCart = useCallback(async () => {
		setIsLoading(true);

		try {
			const sessionId = getCartSessionId();

			// For authenticated users, sessionId will be null
			const url = sessionId
				? `/api/shopping-cart/current?sessionId=${sessionId}`
				: "/api/shopping-cart/current";

			const data = await apiCall(url, {
				credentials: "include", // Important for authenticated users
			});

			if (data.success && data.cart) {
				setCart(transformCartData(data.cart));
				setCartId(data.cart.id);
			} else {
				setCart([]);
				setCartId(null);
			}
		} catch {
			// Cart not found is not really an error for new users
			setCart([]);
			setCartId(null);
		} finally {
			setIsLoading(false);
		}
	}, [tenantSlug, currentUser]);

	// Add item to cart
	const addToCart = async (
		productId: string,
		quantity: number,
	): Promise<boolean> => {
		setIsLoading(true);

		try {
			const sessionId = getCartSessionId();

			// Build request body conditionally
			const body: { productId: string; quantity: number; sessionId?: string } =
				{
					productId,
					quantity,
				};

			// Only include sessionId for guests
			if (sessionId) {
				body.sessionId = sessionId;
			}

			const data = await apiCall("/api/shopping-cart/add-item", {
				method: "POST",
				credentials: "include", // Important for authenticated users
				body: JSON.stringify(body),
			});

			if (data.success && data.cart) {
				setCart(transformCartData(data.cart));
				setCartId(data.cart.id);
				addToast({
					title: "Added to Cart",
					description: `Item added successfully (Qty: ${quantity})`,
					color: "success",
				});
				return true;
			}

			addToast({
				title: "Error",
				description: "Failed to add item to cart",
				color: "danger",
			});
			return false;
		} catch {
			addToast({
				title: "Error",
				description: "Failed to add item to cart",
				color: "danger",
			});
			return false;
		} finally {
			setIsLoading(false);
		}
	}; // Remove item from cart
	const removeFromCart = async (itemId: string): Promise<boolean> => {
		setIsLoading(true);

		try {
			const sessionId = getCartSessionId();

			const body: { itemId: string; sessionId?: string } = { itemId };
			if (sessionId) body.sessionId = sessionId;

			const data = await apiCall("/api/shopping-cart/remove-item", {
				method: "POST",
				credentials: "include",
				body: JSON.stringify(body),
			});

			if (data.success && data.cart) {
				setCart(transformCartData(data.cart));
				addToast({
					title: "Item Removed",
					description: "Item removed from cart",
					color: "warning",
				});
				return true;
			}

			addToast({
				title: "Error",
				description: "Failed to remove item",
				color: "danger",
			});
			return false;
		} catch {
			addToast({
				title: "Error",
				description: "Failed to remove item",
				color: "danger",
			});
			return false;
		} finally {
			setIsLoading(false);
		}
	};

	// Update item quantity
	const updateQuantity = async (
		itemId: string,
		quantity: number,
	): Promise<boolean> => {
		if (quantity <= 0) {
			return removeFromCart(itemId);
		}

		setIsLoading(true);

		try {
			const sessionId = getCartSessionId();

			const body: { itemId: string; quantity: number; sessionId?: string } = {
				itemId,
				quantity,
			};
			if (sessionId) body.sessionId = sessionId;

			const data = await apiCall("/api/shopping-cart/update-item", {
				method: "POST",
				credentials: "include",
				body: JSON.stringify(body),
			});

			if (data.success && data.cart) {
				setCart(transformCartData(data.cart));
				addToast({
					title: "Quantity Updated",
					description: `Updated to ${quantity} item${quantity > 1 ? "s" : ""}`,
					color: "success",
				});
				return true;
			}

			addToast({
				title: "Error",
				description: "Failed to update quantity",
				color: "danger",
			});
			return false;
		} catch {
			addToast({
				title: "Error",
				description: "Failed to update quantity",
				color: "danger",
			});
			return false;
		} finally {
			setIsLoading(false);
		}
	};

	// Clear entire cart
	const clearCart = async (): Promise<boolean> => {
		setIsLoading(true);

		try {
			const sessionId = getCartSessionId();

			const body: { sessionId?: string } = {};
			if (sessionId) body.sessionId = sessionId;

			const data = await apiCall("/api/shopping-cart/clear", {
				method: "POST",
				credentials: "include",
				body: JSON.stringify(body),
			});

			if (data.success) {
				setCart([]);
				setCartId(null);
				addToast({
					title: "Cart Cleared",
					description: "All items removed from cart",
					color: "warning",
				});
				return true;
			}

			addToast({
				title: "Error",
				description: "Failed to clear cart",
				color: "danger",
			});
			return false;
		} catch {
			addToast({
				title: "Error",
				description: "Failed to clear cart",
				color: "danger",
			});
			return false;
		} finally {
			setIsLoading(false);
		}
	};

	// Cart migration handler
	const handleCartMigration = async (
		strategy: "merge" | "replace_with_guest" | "keep_user",
	) => {
		const sessionKey = `cart_session_${tenantSlug}`;
		const guestSessionId = localStorage.getItem(sessionKey);

		if (!guestSessionId) {
			throw new Error("No guest session found");
		}

		try {
			const response = await fetch("/api/shopping-cart/migrate-guest-cart", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify({
					guestSessionId,
					strategy,
				}),
			});

			const data = await response.json();

			if (!data.success) {
				throw new Error(data.error || "Migration failed");
			}

			// Refresh cart after migration
			await refreshCart();

			// Clear guest session from localStorage
			localStorage.removeItem(sessionKey);

			return data;
		} catch (error) {
			console.error("Cart migration error:", error);
			throw error;
		}
	};

	// Check if migration is needed when user logs in
	const checkMigrationNeeded = async () => {
		if (!currentUser || isUserLoading) return;

		const sessionKey = `cart_session_${tenantSlug}`;
		const guestSessionId = localStorage.getItem(sessionKey);

		if (!guestSessionId) return;

		// Fetch guest cart to get item count
		try {
			const response = await fetch(
				`/api/shopping-cart/current?sessionId=${guestSessionId}`,
				{
					credentials: "include",
				},
			);

			if (response.ok) {
				const data = await response.json();
				if (data.success && data.cart) {
					const guestCart = data.cart as ShoppingCart;
					const itemCount = guestCart.items?.length || 0;

					if (itemCount > 0) {
						setGuestCartItemCount(itemCount);
						setShowMigrationDialog(true);
					}
				}
			}
		} catch (error) {
			console.error("Error checking migration:", error);
		}
	};

	// Cart UI actions
	const openCart = () => setIsCartOpen(true);
	const closeCart = () => setIsCartOpen(false);
	const toggleCart = () => setIsCartOpen(!isCartOpen);

	// Load user on mount
	// biome-ignore lint/correctness/useExhaustiveDependencies: fetchCurrentUser is stable and should only run once
	useEffect(() => {
		fetchCurrentUser();
	}, []);

	// Check if migration is needed when user state changes
	// biome-ignore lint/correctness/useExhaustiveDependencies: Only needs to run when user state changes
	useEffect(() => {
		checkMigrationNeeded();
	}, [currentUser, isUserLoading]);

	// Load cart when user state is ready
	useEffect(() => {
		if (!isUserLoading) {
			refreshCart();
		}
	}, [isUserLoading, refreshCart]);

	const contextValue: CartContextType = {
		// State
		cart,
		isLoading,
		error,
		cartCount,
		cartTotal,
		cartId,

		// User state
		currentUser,
		isUserLoading,

		// Actions
		addToCart,
		removeFromCart,
		updateQuantity,
		clearCart,
		refreshCart,

		// UI state
		isCartOpen,
		openCart,
		closeCart,
		toggleCart,
	};

	return (
		<CartContext.Provider value={contextValue}>
			{children}

			{/* Cart Migration Dialog */}
			<CartMigrationDialog
				isOpen={showMigrationDialog}
				onClose={() => setShowMigrationDialog(false)}
				onMigrate={handleCartMigration}
				guestItemCount={guestCartItemCount}
				userItemCount={cart.length}
				tenantSlug={tenantSlug}
			/>
		</CartContext.Provider>
	);
}
