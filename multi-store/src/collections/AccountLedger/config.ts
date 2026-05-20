import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const AccountLedger: CollectionConfig = {
	slug: "account-ledger",
	labels: { singular: "Account Ledger Entry", plural: "Account Ledger" },
	admin: {
		useAsTitle: "description",
		group: "Financial Management",
		defaultColumns: [
			"transactionDate",
			"accountType",
			"accountId",
			"transactionType",
			"amount",
			"balance",
		],
		listSearchableFields: ["accountId", "description", "referenceId"],
	},
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	hooks: {
		beforeChange: [
			async ({ data, operation }) => {
				if (operation === "create") {
					data.transactionDate = data.transactionDate || new Date();
				}
				return data;
			},
		],
		afterChange: [
			async ({ doc, operation }) => {
				if (operation === "create" || operation === "update") {
					// TODO: Recalculate account balance for the affected account
					console.log(
						`Account ledger entry updated for ${doc.accountType}: ${doc.accountId}`,
					);
					// TODO: Update customer/vendor balance field
				}
			},
		],
	},
	fields: [
		{
			name: "accountType",
			type: "select",
			required: true,
			options: [
				{ label: "Customer", value: "customer" },
				{ label: "Vendor", value: "vendor" },
				{ label: "Internal", value: "internal" },
				{ label: "Bank", value: "bank" },
				{ label: "Cash", value: "cash" },
			],
			admin: {
				description: "Type of account this transaction affects",
			},
		},
		{
			name: "accountId",
			type: "text",
			required: true,
			admin: {
				description: "ID of the customer/vendor/account being affected",
			},
		},
		{
			name: "accountName",
			type: "text",
			admin: {
				description: "Name of the account holder (auto-populated)",
			},
		},
		{
			name: "transactionType",
			type: "select",
			required: true,
			options: [
				{ label: "Charge", value: "charge" },
				{ label: "Payment Received", value: "payment" },
				{ label: "Credit", value: "credit" },
				{ label: "Debit", value: "debit" },
				{ label: "Advance Payment", value: "advance" },
				{ label: "Refund", value: "refund" },
				{ label: "Adjustment", value: "adjustment" },
				{ label: "Write-off", value: "writeoff" },
			],
			admin: {
				description: "Type of financial transaction",
			},
		},
		{
			name: "amount",
			type: "number",
			required: true,
			min: 0,
			admin: {
				description: "Transaction amount (always positive)",
			},
		},
		{
			name: "balance",
			type: "number",
			admin: {
				readOnly: true,
				description: "Running balance after this transaction (auto-calculated)",
			},
		},
		{
			name: "referenceType",
			type: "select",
			options: [
				{ label: "Service Order", value: "service-order" },
				{ label: "Purchase Order", value: "purchase-order" },
				{ label: "Payment", value: "payment" },
				{ label: "Invoice", value: "invoice" },
				{ label: "Goods Receipt", value: "goods-receipt" },
				{ label: "Manual Entry", value: "manual" },
				{ label: "System Adjustment", value: "system" },
			],
			admin: {
				description: "Type of document that generated this transaction",
			},
		},
		{
			name: "referenceId",
			type: "text",
			admin: {
				description:
					"ID of the related document (service order, purchase order, etc.)",
			},
		},
		{
			name: "referenceNumber",
			type: "text",
			admin: {
				description: "Human-readable reference number (invoice number, etc.)",
			},
		},
		{
			name: "description",
			type: "text",
			required: true,
			admin: {
				description: "Description of the transaction",
			},
		},
		{
			name: "transactionDate",
			type: "date",
			required: true,
			defaultValue: () => new Date(),
			admin: {
				description: "Date when the transaction occurred",
			},
		},
		{
			name: "dueDate",
			type: "date",
			admin: {
				condition: (data) => data.transactionType === "charge",
				description: "Due date for charges/invoices",
			},
		},
		{
			name: "paymentMethod",
			type: "select",
			options: [
				{ label: "Cash", value: "cash" },
				{ label: "Credit Card", value: "credit-card" },
				{ label: "Debit Card", value: "debit-card" },
				{ label: "Bank Transfer", value: "bank-transfer" },
				{ label: "UPI", value: "upi" },
				{ label: "Cheque", value: "cheque" },
				{ label: "Online Payment", value: "online" },
				{ label: "Credit", value: "credit" },
			],
			admin: {
				condition: (data) =>
					data.transactionType === "payment" ||
					data.transactionType === "advance",
				description: "Method of payment",
			},
		},
		{
			name: "paymentReference",
			type: "text",
			admin: {
				condition: (data) =>
					data.transactionType === "payment" ||
					data.transactionType === "advance",
				description:
					"Payment reference number, transaction ID, or cheque number",
			},
		},
		{
			name: "status",
			type: "select",
			required: true,
			defaultValue: "completed",
			options: [
				{ label: "Pending", value: "pending" },
				{ label: "Completed", value: "completed" },
				{ label: "Failed", value: "failed" },
				{ label: "Cancelled", value: "cancelled" },
				{ label: "Disputed", value: "disputed" },
				{ label: "Refunded", value: "refunded" },
			],
			admin: {
				description: "Transaction status",
			},
		},
		{
			name: "currency",
			type: "text",
			defaultValue: "INR",
			admin: {
				description: "Currency code (INR, USD, etc.)",
			},
		},
		{
			name: "taxAmount",
			type: "number",
			min: 0,
			admin: {
				description: "Tax amount included in this transaction",
			},
		},
		{
			name: "discountAmount",
			type: "number",
			min: 0,
			admin: {
				description: "Discount amount applied",
			},
		},
		{
			name: "createdBy",
			type: "relationship",
			relationTo: "users",
			admin: {
				readOnly: true,
				description: "User who created this ledger entry",
			},
		},
		{
			name: "approvedBy",
			type: "relationship",
			relationTo: "users",
			admin: {
				condition: (data) => data.amount > 10000, // Require approval for large amounts
				description: "User who approved this transaction",
			},
		},
		{
			name: "notes",
			type: "textarea",
			admin: {
				description: "Additional notes about this transaction",
			},
		},
		{
			name: "attachments",
			type: "array",
			fields: [
				{
					name: "file",
					type: "upload",
					relationTo: "media",
				},
				{
					name: "description",
					type: "text",
				},
			],
			admin: {
				description: "Receipts, invoices, or other supporting documents",
			},
		},
		{
			name: "isReconciled",
			type: "checkbox",
			defaultValue: false,
			admin: {
				description:
					"Whether this transaction has been reconciled with bank statements",
			},
		},
		{
			name: "reconciledDate",
			type: "date",
			admin: {
				condition: (data) => data.isReconciled,
				description: "Date when transaction was reconciled",
			},
		},
	],
};
