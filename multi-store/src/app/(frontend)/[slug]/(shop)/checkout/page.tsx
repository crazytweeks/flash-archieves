"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { ShoppingBag } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { CheckoutFormExample } from "@/components/checkout/CheckoutFormExample";
import { useCart } from "@/contexts/CartContext";

export default function CheckoutPage() {
	const params = useParams();
	const router = useRouter();
	const { cart, isLoading, cartCount } = useCart();
	const tenantSlug = params.slug as string;

	// Redirect to cart if empty
	useEffect(() => {
		if (!isLoading && cart.length === 0) {
			router.push("/account?tab=cart");
		}
	}, [cart, isLoading, router]);

	if (isLoading) {
		return (
			<div className="container mx-auto px-4 py-8">
				<Card>
					<CardBody className="text-center py-8">
						<p className="text-default-500">Loading checkout...</p>
					</CardBody>
				</Card>
			</div>
		);
	}

	if (cart.length === 0) {
		return (
			<div className="container mx-auto px-4 py-8">
				<Card>
					<CardBody className="text-center py-12">
						<ShoppingBag className="h-20 w-20 text-default-300 mx-auto mb-6 stroke-1" />
						<h3 className="text-xl font-semibold text-default-700 mb-3">
							Your cart is empty
						</h3>
						<p className="text-default-500 text-sm mb-6 max-w-md mx-auto">
							Looks like you haven't added anything yet. Explore our collection
							and find something you love!
						</p>
						<Button
							color="primary"
							variant="flat"
							size="lg"
							onPress={() => router.push(`/${tenantSlug}`)}
							className="font-medium"
						>
							Start Shopping
						</Button>
					</CardBody>
				</Card>
			</div>
		);
	}

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="mb-6">
				<h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
				<p className="text-sm text-muted-foreground">
					Complete your order with {cartCount}{" "}
					{cartCount === 1 ? "item" : "items"}
				</p>
			</div>

			<CheckoutFormExample tenantSlug={tenantSlug} />
		</div>
	);
}
