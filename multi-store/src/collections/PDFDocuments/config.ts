import type { CollectionConfig } from "payload";

export const PDFDocuments: CollectionConfig = {
	slug: "pdf-documents",

	labels: {
		singular: "PDF Document",
		plural: "PDF Documents",
	},
	admin: {
		useAsTitle: "documentName",
		description:
			"Generated PDF documents for service orders, receipts, and reports",
		defaultColumns: [
			"documentName",
			"documentType",
			"serviceOrder",
			"status",
			"createdAt",
		],
		group: "Service Management",
	},
	access: {
		read: ({ req: { user } }) => Boolean(user),
		create: ({ req: { user } }) => Boolean(user),
		update: ({ req: { user } }) => Boolean(user),
		delete: ({ req: { user } }) => Boolean(user),
	},
	hooks: {
		beforeChange: [
			({ data, operation }) => {
				// Auto-generate document ID if not provided
				if (operation === "create" && !data.documentId) {
					const typePrefix =
						data.documentType?.substring(0, 3).toUpperCase() || "DOC";
					data.documentId = `${typePrefix}-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
				}

				// Generate document name if not provided
				if (
					operation === "create" &&
					!data.documentName &&
					data.serviceOrder &&
					data.documentType
				) {
					const serviceNumber =
						data.serviceOrderData?.serviceNumber || "Unknown";
					data.documentName = `${data.documentType.toUpperCase()}-${serviceNumber}`;
				}

				return data;
			},
		],
	},
	fields: [
		{
			name: "documentId",
			type: "text",
			label: "Document ID",
			required: true,
			unique: true,
			admin: {
				readOnly: true,
				description: "Auto-generated unique identifier for this document",
			},
		},
		{
			name: "documentName",
			type: "text",
			label: "Document Name",
			required: true,
			admin: {
				description: "Display name for this document",
			},
		},
		{
			name: "documentType",
			type: "select",
			label: "Document Type",
			required: true,
			options: [
				{ label: "Service Receipt", value: "service_receipt" },
				{ label: "Work Order", value: "work_order" },
				{ label: "Cost Estimate", value: "estimate" },
				{ label: "Invoice", value: "invoice" },
				{ label: "Completion Certificate", value: "completion_certificate" },
				{ label: "Warranty Certificate", value: "warranty_certificate" },
				{ label: "Diagnosis Report", value: "diagnosis_report" },
				{ label: "Parts List", value: "parts_list" },
				{ label: "Customer Agreement", value: "customer_agreement" },
				{ label: "Pickup Receipt", value: "pickup_receipt" },
				{ label: "Delivery Receipt", value: "delivery_receipt" },
				{
					label: "Custom Document",
					value: "custom_document",
				},
			],
			admin: {
				description: "Type of document generated",
			},
		},
		{
			name: "customDocumentType",
			type: "text",
			label: "Custom Document Type",
			admin: {
				condition: (_data, siblingData) =>
					siblingData.documentType === "custom_document",
				description: "Specify the type for custom documents",
			},
		},
		{
			name: "serviceOrder",
			type: "relationship",
			relationTo: "service-orders",
			label: "Related Service Order",
			admin: {
				description: "Service order this document is related to",
			},
		},
		{
			name: "customer",
			type: "relationship",
			relationTo: "customers",
			label: "Customer",
			required: true,
			admin: {
				description: "Customer this document is for",
			},
		},
		{
			name: "template",
			type: "select",
			label: "PDF Template",
			required: true,
			options: [
				{ label: "Standard Service Receipt", value: "standard_receipt" },
				{ label: "Professional Work Order", value: "professional_work_order" },
				{ label: "Detailed Estimate", value: "detailed_estimate" },
				{ label: "Simple Invoice", value: "simple_invoice" },
				{ label: "Branded Certificate", value: "branded_certificate" },
				{ label: "Technical Report", value: "technical_report" },
				{ label: "Custom Template", value: "custom_template" },
			],
			admin: {
				description: "Template used to generate this PDF",
			},
		},
		{
			name: "status",
			type: "select",
			label: "Status",
			required: true,
			defaultValue: "pending",
			options: [
				{ label: "Pending", value: "pending" },
				{ label: "Generating", value: "generating" },
				{ label: "Generated", value: "generated" },
				{ label: "Failed", value: "failed" },
				{ label: "Sent", value: "sent" },
				{ label: "Downloaded", value: "downloaded" },
			],
			admin: {
				description: "Current status of document generation",
			},
		},
		{
			name: "file",
			type: "upload",
			relationTo: "media",
			label: "PDF File",
			admin: {
				description: "Generated PDF file",
			},
		},
		{
			name: "generation",
			type: "group",
			label: "Generation Details",
			fields: [
				{
					name: "generatedAt",
					type: "date",
					label: "Generated At",
					admin: {
						readOnly: true,
						description: "When the PDF was generated",
					},
				},
				{
					name: "generatedBy",
					type: "relationship",
					relationTo: "users",
					label: "Generated By",
					admin: {
						readOnly: true,
						description: "User who triggered PDF generation",
					},
				},
				{
					name: "generationTime",
					type: "number",
					label: "Generation Time (ms)",
					admin: {
						readOnly: true,
						description: "Time taken to generate the PDF",
					},
				},
				{
					name: "fileSize",
					type: "number",
					label: "File Size (bytes)",
					admin: {
						readOnly: true,
						description: "Size of the generated PDF file",
					},
				},
			],
		},
		{
			name: "content",
			type: "group",
			label: "Document Content",
			fields: [
				{
					name: "title",
					type: "text",
					label: "Document Title",
					admin: {
						description: "Title that appears on the document",
					},
				},
				{
					name: "subtitle",
					type: "text",
					label: "Document Subtitle",
					admin: {
						description: "Subtitle or secondary heading",
					},
				},
				{
					name: "headerText",
					type: "textarea",
					label: "Header Text",
					admin: {
						description: "Text that appears in the document header",
					},
				},
				{
					name: "footerText",
					type: "textarea",
					label: "Footer Text",
					admin: {
						description: "Text that appears in the document footer",
					},
				},
				{
					name: "customFields",
					type: "json",
					label: "Custom Fields",
					admin: {
						description:
							"Additional data fields specific to this document type",
					},
				},
			],
		},
		{
			name: "formatting",
			type: "group",
			label: "Formatting Options",
			fields: [
				{
					name: "pageSize",
					type: "select",
					label: "Page Size",
					defaultValue: "A4",
					options: [
						{ label: "A4", value: "A4" },
						{ label: "Letter", value: "Letter" },
						{ label: "Legal", value: "Legal" },
						{ label: "A3", value: "A3" },
					],
				},
				{
					name: "orientation",
					type: "select",
					label: "Orientation",
					defaultValue: "portrait",
					options: [
						{ label: "Portrait", value: "portrait" },
						{ label: "Landscape", value: "landscape" },
					],
				},
				{
					name: "includeHeader",
					type: "checkbox",
					label: "Include Header",
					defaultValue: true,
				},
				{
					name: "includeFooter",
					type: "checkbox",
					label: "Include Footer",
					defaultValue: true,
				},
				{
					name: "includeLogo",
					type: "checkbox",
					label: "Include Company Logo",
					defaultValue: true,
				},
				{
					name: "watermark",
					type: "text",
					label: "Watermark Text",
					admin: {
						description: "Optional watermark text (e.g., DRAFT, COPY)",
					},
				},
			],
		},
		{
			name: "sharing",
			type: "group",
			label: "Sharing & Access",
			fields: [
				{
					name: "isPublic",
					type: "checkbox",
					label: "Public Access",
					defaultValue: false,
					admin: {
						description:
							"Whether this document can be accessed without authentication",
					},
				},
				{
					name: "accessToken",
					type: "text",
					label: "Access Token",
					admin: {
						readOnly: true,
						description: "Unique token for secure document access",
					},
				},
				{
					name: "expiresAt",
					type: "date",
					label: "Access Expires At",
					admin: {
						description: "When public access to this document expires",
					},
				},
				{
					name: "downloadCount",
					type: "number",
					label: "Download Count",
					defaultValue: 0,
					admin: {
						readOnly: true,
						description: "Number of times this document has been downloaded",
					},
				},
				{
					name: "lastAccessed",
					type: "date",
					label: "Last Accessed",
					admin: {
						readOnly: true,
						description: "When this document was last accessed",
					},
				},
			],
		},
		{
			name: "delivery",
			type: "group",
			label: "Delivery Options",
			fields: [
				{
					name: "emailSent",
					type: "checkbox",
					label: "Email Sent",
					defaultValue: false,
					admin: {
						readOnly: true,
						description: "Whether this document has been emailed",
					},
				},
				{
					name: "emailSentAt",
					type: "date",
					label: "Email Sent At",
					admin: {
						readOnly: true,
						description: "When the document was emailed",
					},
				},
				{
					name: "printCount",
					type: "number",
					label: "Print Count",
					defaultValue: 0,
					admin: {
						readOnly: true,
						description: "Number of times this document has been printed",
					},
				},
			],
		},
		{
			name: "metadata",
			type: "group",
			label: "Metadata",
			fields: [
				{
					name: "version",
					type: "text",
					label: "Version",
					defaultValue: "1.0",
					admin: {
						description: "Document version number",
					},
				},
				{
					name: "tags",
					type: "select",
					label: "Tags",
					hasMany: true,
					options: [
						{ label: "Customer Document", value: "customer" },
						{ label: "Internal Document", value: "internal" },
						{ label: "Official Receipt", value: "official" },
						{ label: "Draft", value: "draft" },
						{ label: "Final", value: "final" },
						{ label: "Urgent", value: "urgent" },
						{ label: "Confidential", value: "confidential" },
					],
					admin: {
						description: "Tags for categorizing documents",
					},
				},
				{
					name: "notes",
					type: "textarea",
					label: "Notes",
					admin: {
						description: "Internal notes about this document",
					},
				},
			],
		},
	],
	timestamps: true,
};
