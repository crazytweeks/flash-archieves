/**
 * Order Invoice PDF Template
 * React-based PDF template using @react-pdf/renderer
 * Can be used for both PDF generation and preview
 */

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type React from "react";
import type { CompanyInfo, Order, OrderItem } from "@/types/order";

// Register fonts (optional - for better typography)
// Font.register({
//   family: 'Inter',
//   src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2',
// });

// Define styles
const styles = StyleSheet.create({
	page: {
		flexDirection: "column",
		backgroundColor: "#FFFFFF",
		padding: 40,
		fontFamily: "Helvetica",
	},
	header: {
		marginBottom: 30,
		borderBottom: 2,
		borderBottomColor: "#3B82F6",
		paddingBottom: 20,
	},
	companyName: {
		fontSize: 24,
		fontWeight: "bold",
		color: "#1F2937",
		marginBottom: 5,
	},
	invoiceTitle: {
		fontSize: 32,
		fontWeight: "bold",
		color: "#3B82F6",
		textAlign: "right",
		marginBottom: 10,
	},
	invoiceNumber: {
		fontSize: 12,
		color: "#6B7280",
		textAlign: "right",
		marginBottom: 5,
	},
	section: {
		marginBottom: 20,
	},
	sectionTitle: {
		fontSize: 14,
		fontWeight: "bold",
		color: "#1F2937",
		marginBottom: 10,
		textTransform: "uppercase",
		letterSpacing: 0.5,
	},
	row: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: 15,
	},
	column: {
		flexDirection: "column",
		width: "48%",
	},
	label: {
		fontSize: 10,
		color: "#6B7280",
		marginBottom: 3,
		fontWeight: "bold",
	},
	value: {
		fontSize: 12,
		color: "#1F2937",
		marginBottom: 2,
	},
	table: {
		marginTop: 20,
	},
	tableHeader: {
		flexDirection: "row",
		backgroundColor: "#F3F4F6",
		padding: 10,
		fontWeight: "bold",
		borderTopLeftRadius: 4,
		borderTopRightRadius: 4,
	},
	tableRow: {
		flexDirection: "row",
		borderBottomWidth: 1,
		borderBottomColor: "#E5E7EB",
		padding: 10,
		minHeight: 40,
	},
	tableCol1: {
		width: "10%",
	},
	tableCol2: {
		width: "45%",
	},
	tableCol3: {
		width: "15%",
		textAlign: "right",
	},
	tableCol4: {
		width: "15%",
		textAlign: "right",
	},
	tableCol5: {
		width: "15%",
		textAlign: "right",
	},
	tableHeaderText: {
		fontSize: 10,
		fontWeight: "bold",
		color: "#1F2937",
	},
	tableText: {
		fontSize: 10,
		color: "#374151",
	},
	totalsSection: {
		marginTop: 20,
		alignItems: "flex-end",
	},
	totalRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		width: 250,
		marginBottom: 8,
	},
	totalLabel: {
		fontSize: 11,
		color: "#6B7280",
	},
	totalValue: {
		fontSize: 11,
		color: "#1F2937",
		fontWeight: "bold",
	},
	grandTotal: {
		flexDirection: "row",
		justifyContent: "space-between",
		width: 250,
		paddingTop: 10,
		borderTopWidth: 2,
		borderTopColor: "#3B82F6",
		marginTop: 10,
	},
	grandTotalLabel: {
		fontSize: 14,
		fontWeight: "bold",
		color: "#1F2937",
	},
	grandTotalValue: {
		fontSize: 14,
		fontWeight: "bold",
		color: "#3B82F6",
	},
	footer: {
		marginTop: 40,
		paddingTop: 20,
		borderTopWidth: 1,
		borderTopColor: "#E5E7EB",
	},
	footerText: {
		fontSize: 9,
		color: "#6B7280",
		textAlign: "center",
		marginBottom: 5,
	},
	statusBadge: {
		fontSize: 10,
		fontWeight: "bold",
		padding: "5 10",
		borderRadius: 4,
		textAlign: "center",
		marginTop: 5,
	},
	statusConfirmed: {
		backgroundColor: "#D1FAE5",
		color: "#065F46",
	},
	statusPending: {
		backgroundColor: "#FEF3C7",
		color: "#92400E",
	},
	statusCancelled: {
		backgroundColor: "#FEE2E2",
		color: "#991B1B",
	},
});

interface OrderInvoiceTemplateProps {
	order: Order;
	companyInfo?: CompanyInfo;
}

export const OrderInvoiceTemplate: React.FC<OrderInvoiceTemplateProps> = ({
	order,
	companyInfo,
}) => {
	// Format currency
	const formatCurrency = (amount: number, currency: string = "INR") => {
		const symbol =
			{
				INR: "₹",
				USD: "$",
				EUR: "€",
				GBP: "£",
			}[currency] || currency;

		return `${symbol}${(amount / 100).toFixed(2)}`;
	};

	// Format date
	const formatDate = (date: string | Date) => {
		return new Date(date).toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	// Get status color
	const getStatusStyle = (status: string) => {
		switch (status) {
			case "confirmed":
			case "processing":
			case "shipped":
			case "delivered":
				return styles.statusConfirmed;
			case "pending_payment":
			case "draft":
				return styles.statusPending;
			case "cancelled":
			case "payment_failed":
			case "refunded":
				return styles.statusCancelled;
			default:
				return styles.statusPending;
		}
	};

	const company = companyInfo || {
		name: "Your Store Name",
		address: "123 Business St, City, State, ZIP",
		phone: "+1 (555) 123-4567",
		email: "support@yourstore.com",
		website: "www.yourstore.com",
	};

	return (
		<Document>
			<Page size="A4" style={styles.page}>
				{/* Header */}
				<View style={styles.header}>
					<View style={styles.row}>
						<View style={styles.column}>
							<Text style={styles.companyName}>{company.name}</Text>
							{company.address && (
								<Text style={styles.value}>{company.address}</Text>
							)}
							{company.phone && (
								<Text style={styles.value}>{company.phone}</Text>
							)}
							{company.email && (
								<Text style={styles.value}>{company.email}</Text>
							)}
						</View>
						<View style={styles.column}>
							<Text style={styles.invoiceTitle}>INVOICE</Text>
							<Text style={styles.invoiceNumber}>#{order.orderNumber}</Text>
							<Text style={styles.invoiceNumber}>
								Date: {formatDate(order.createdAt)}
							</Text>
							<View style={[styles.statusBadge, getStatusStyle(order.status)]}>
								<Text>{order.status.replace("_", " ").toUpperCase()}</Text>
							</View>
						</View>
					</View>
				</View>

				{/* Bill To & Ship To */}
				<View style={styles.section}>
					<View style={styles.row}>
						{/* Bill To */}
						<View style={styles.column}>
							<Text style={styles.sectionTitle}>Bill To</Text>
							<Text style={styles.value}>{order.customerInfo.name}</Text>
							<Text style={styles.value}>{order.customerInfo.email}</Text>
							{order.customerInfo.phone && (
								<Text style={styles.value}>{order.customerInfo.phone}</Text>
							)}
							{order.addresses?.billing && (
								<>
									<Text style={styles.value}>
										{order.addresses.billing.line1}
									</Text>
									{order.addresses.billing.line2 && (
										<Text style={styles.value}>
											{order.addresses.billing.line2}
										</Text>
									)}
									<Text style={styles.value}>
										{order.addresses.billing.city},{" "}
										{order.addresses.billing.state}{" "}
										{order.addresses.billing.postalCode}
									</Text>
									<Text style={styles.value}>
										{order.addresses.billing.country}
									</Text>
								</>
							)}
						</View>

						{/* Ship To */}
						{order.addresses?.shipping &&
							!order.addresses.shipping.sameAsBilling && (
								<View style={styles.column}>
									<Text style={styles.sectionTitle}>Ship To</Text>
									<Text style={styles.value}>
										{order.addresses.shipping.name}
									</Text>
									<Text style={styles.value}>
										{order.addresses.shipping.line1}
									</Text>
									{order.addresses.shipping.line2 && (
										<Text style={styles.value}>
											{order.addresses.shipping.line2}
										</Text>
									)}
									<Text style={styles.value}>
										{order.addresses.shipping.city},{" "}
										{order.addresses.shipping.state}{" "}
										{order.addresses.shipping.postalCode}
									</Text>
									<Text style={styles.value}>
										{order.addresses.shipping.country}
									</Text>
								</View>
							)}
					</View>
				</View>

				{/* Items Table */}
				<View style={styles.table}>
					{/* Table Header */}
					<View style={styles.tableHeader}>
						<Text style={[styles.tableHeaderText, styles.tableCol1]}>#</Text>
						<Text style={[styles.tableHeaderText, styles.tableCol2]}>
							Product
						</Text>
						<Text style={[styles.tableHeaderText, styles.tableCol3]}>
							Quantity
						</Text>
						<Text style={[styles.tableHeaderText, styles.tableCol4]}>
							Unit Price
						</Text>
						<Text style={[styles.tableHeaderText, styles.tableCol5]}>
							Total
						</Text>
					</View>

					{/* Table Rows */}
					{order.items.map((item: OrderItem, index: number) => (
						<View key={item.id || `item-${index}`} style={styles.tableRow}>
							<Text style={[styles.tableText, styles.tableCol1]}>
								{index + 1}
							</Text>
							<View style={styles.tableCol2}>
								<Text style={styles.tableText}>
									{item.productSnapshot.name}
								</Text>
								{item.productSnapshot.sku && (
									<Text
										style={[
											styles.tableText,
											{ fontSize: 8, color: "#9CA3AF" },
										]}
									>
										SKU: {item.productSnapshot.sku}
									</Text>
								)}
							</View>
							<Text style={[styles.tableText, styles.tableCol3]}>
								{item.quantity}
							</Text>
							<Text style={[styles.tableText, styles.tableCol4]}>
								{formatCurrency(item.unitPrice, order.pricing.currency)}
							</Text>
							<Text style={[styles.tableText, styles.tableCol5]}>
								{formatCurrency(item.totalPrice, order.pricing.currency)}
							</Text>
						</View>
					))}
				</View>

				{/* Totals */}
				<View style={styles.totalsSection}>
					<View style={styles.totalRow}>
						<Text style={styles.totalLabel}>Subtotal:</Text>
						<Text style={styles.totalValue}>
							{formatCurrency(order.pricing.subtotal, order.pricing.currency)}
						</Text>
					</View>

					{order.pricing.taxAmount > 0 && (
						<View style={styles.totalRow}>
							<Text style={styles.totalLabel}>Tax:</Text>
							<Text style={styles.totalValue}>
								{formatCurrency(
									order.pricing.taxAmount,
									order.pricing.currency,
								)}
							</Text>
						</View>
					)}

					{order.pricing.shippingAmount > 0 && (
						<View style={styles.totalRow}>
							<Text style={styles.totalLabel}>Shipping:</Text>
							<Text style={styles.totalValue}>
								{formatCurrency(
									order.pricing.shippingAmount,
									order.pricing.currency,
								)}
							</Text>
						</View>
					)}

					<View style={styles.grandTotal}>
						<Text style={styles.grandTotalLabel}>TOTAL:</Text>
						<Text style={styles.grandTotalValue}>
							{formatCurrency(order.pricing.total, order.pricing.currency)}
						</Text>
					</View>
				</View>

				{/* Notes */}
				{order.customerNotes && (
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>Customer Notes</Text>
						<Text style={styles.value}>{order.customerNotes}</Text>
					</View>
				)}

				{/* Footer */}
				<View style={styles.footer}>
					<Text style={styles.footerText}>Thank you for your business!</Text>
					{company.website && (
						<Text style={styles.footerText}>{company.website}</Text>
					)}
					{company.taxId && (
						<Text style={styles.footerText}>Tax ID: {company.taxId}</Text>
					)}
					<Text style={styles.footerText}>
						For any questions, please contact {company.email || "support"}
					</Text>
				</View>
			</Page>
		</Document>
	);
};
