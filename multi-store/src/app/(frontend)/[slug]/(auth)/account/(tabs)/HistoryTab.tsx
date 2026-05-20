"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Spinner } from "@heroui/spinner";
import { addToast } from "@heroui/toast";
import { Activity, Calendar, CreditCard } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils/formatters";
import type { PaymentTransaction } from "@/payload-types";

export function HistoryTab() {
	const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const fetchTransactions = async () => {
			try {
				setIsLoading(true);
				const response = await fetch("/api/users/me/transactions", {
					credentials: "include",
				});

				const data = await response.json();

				if (data.success) {
					setTransactions(data.transactions || []);
				} else {
					throw new Error(data.error || "Failed to fetch transactions");
				}
			} catch (error) {
				console.error("Error fetching transactions:", error);
				addToast({
					title: "Error",
					description: "Failed to load transaction history",
					color: "danger",
				});
			} finally {
				setIsLoading(false);
			}
		};

		fetchTransactions();
	}, []);

	const getStatusColor = (
		status: string,
	): "success" | "warning" | "danger" | "default" => {
		switch (status) {
			case "captured":
			case "success":
				return "success";
			case "authorized":
			case "pending":
				return "warning";
			case "failed":
			case "cancelled":
				return "danger";
			default:
				return "default";
		}
	};

	const getTypeDisplay = (type: string) => {
		switch (type) {
			case "payment":
				return "Payment";
			case "refund":
				return "Refund";
			case "capture":
				return "Capture";
			default:
				return type;
		}
	};

	if (isLoading) {
		return (
			<div className="flex justify-center items-center py-12">
				<Spinner size="lg" />
			</div>
		);
	}

	if (transactions.length === 0) {
		return (
			<Card>
				<CardBody className="text-center py-12">
					<Activity className="h-16 w-16 text-default-300 mx-auto mb-4" />
					<h3 className="text-lg font-medium text-default-600 mb-2">
						No Transaction History
					</h3>
					<p className="text-default-400 text-sm">
						Your transaction history will appear here once you make a purchase
					</p>
				</CardBody>
			</Card>
		);
	}

	return (
		<div className="space-y-4">
			<div className="mb-4">
				<h2 className="text-xl font-semibold">Transaction History</h2>
				<p className="text-sm text-default-500">
					View all your payment transactions
				</p>
			</div>

			{transactions.map((transaction) => (
				<Card key={transaction.id} className="w-full">
					<CardHeader className="flex justify-between items-start pb-2">
						<div className="flex gap-3 items-start">
							<div className="p-2 bg-primary-50 rounded-lg">
								<CreditCard className="h-5 w-5 text-primary-600" />
							</div>
							<div>
								<h4 className="font-medium">
									{getTypeDisplay(transaction.type)}
								</h4>
								<p className="text-xs text-default-500">
									ID: {transaction.transactionId || transaction.id}
								</p>
							</div>
						</div>
						<Chip
							color={getStatusColor(transaction.status)}
							size="sm"
							variant="flat"
						>
							{transaction.status.toUpperCase()}
						</Chip>
					</CardHeader>
					<CardBody className="pt-2">
						<div className="space-y-3">
							<div className="flex justify-between items-center">
								<p className="text-default-500">Amount:</p>
								<p className="text-lg font-semibold">
									{formatPrice(transaction.amount, transaction.currency)}
								</p>
							</div>

							<div className="flex justify-between">
								<p className="text-default-500">Date:</p>
								<div className="flex items-center gap-2">
									<Calendar className="h-4 w-4 text-default-400" />
									<p className="font-medium">
										{new Date(transaction.createdAt).toLocaleDateString(
											"en-IN",
											{
												year: "numeric",
												month: "short",
												day: "numeric",
												hour: "2-digit",
												minute: "2-digit",
											},
										)}
									</p>
								</div>
							</div>

							<div className="flex justify-between">
								<p className="text-default-500">Gateway:</p>
								<p className="font-medium capitalize">{transaction.gateway}</p>
							</div>

							{transaction.paymentMethod && (
								<div className="flex justify-between">
									<p className="text-default-500">Payment Method:</p>
									<p className="font-medium capitalize">
										{transaction.paymentMethod.type || "Card"}
									</p>
								</div>
							)}
						</div>
					</CardBody>
				</Card>
			))}
		</div>
	);
}
