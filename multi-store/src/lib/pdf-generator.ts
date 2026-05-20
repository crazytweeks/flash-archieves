import type { Payload } from "payload";
import type { Customer, PdfDocument, ServiceOrder } from "@/payload-types"; // TODO: Was using "PdfDocument", corrected to "PdfDocument"

// PDF generation utilities for service management
export class PDFGenerator {
	private payload: Payload;

	constructor(payload: Payload) {
		this.payload = payload;
	}

	// Generate service receipt PDF
	async generateServiceReceipt(serviceOrderId: string): Promise<string | null> {
		try {
			// Get service order with customer details
			const serviceOrder = (await this.payload.findByID({
				collection: "service-orders",
				id: serviceOrderId,
				depth: 2,
			})) as ServiceOrder;

			if (!serviceOrder) return null;

			// Get customer information
			const customer = serviceOrder.customer as Customer;

			// Create PDF document record
			const pdfDoc = (await this.payload.create({
				collection: "pdf-documents",
				data: {
					documentType: "service_receipt", // TODO: Fix documentType enum value
					documentId: `SRV-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`, // TODO: Added missing required documentId field
					documentName: `Service Receipt - ${serviceOrder.serviceNumber}`, // TODO: Added missing required documentName field
					template: "standard_receipt", // TODO: Added missing required template field
					content: {
						title: `Service Receipt - ${serviceOrder.serviceNumber}`, // TODO: Was using top-level "title", corrected to "content.title"
					},
					serviceOrder: serviceOrder.id, // TODO: Was using "relatedServiceOrder", corrected to "serviceOrder"
					customer: customer.id, // TODO: Was using "relatedCustomer", corrected to "customer"
					status: "generating",
					// TODO: Removed invalid accessLevel field
					// TODO: Removed invalid data field
				},
			})) as PdfDocument; // TODO: Was using "PdfDocument", corrected to "PdfDocument"

			// Here you would integrate with a PDF generation library like puppeteer, jsPDF, or PDFKit
			// For now, we'll simulate PDF generation
			const pdfContent = this.generateReceiptHTML(serviceOrder, customer);

			// Update document with generated content
			await this.payload.update({
				collection: "pdf-documents",
				id: pdfDoc.id,
				data: {
					status: "generated", // TODO: Was using invalid "completed" status, corrected to "generated"
					content: {
						// TODO: Fix content structure - was assigning HTML string directly to content
						title: `Service Receipt - ${serviceOrder.serviceNumber}`,
						subtitle: "Generated Receipt",
						customFields: pdfContent, // Store HTML content in customFields for now
					},
					// TODO: Removed invalid fileSize field
				},
			});

			return pdfDoc.id;
		} catch (error) {
			console.error("Error generating service receipt:", error);
			return null;
		}
	}

	// Generate service estimate PDF
	async generateServiceEstimate(
		serviceOrderId: string,
	): Promise<string | null> {
		try {
			const serviceOrder = (await this.payload.findByID({
				collection: "service-orders",
				id: serviceOrderId,
				depth: 2,
			})) as ServiceOrder;

			if (!serviceOrder) return null;

			const customer = serviceOrder.customer as Customer;

			const pdfDoc = (await this.payload.create({
				collection: "pdf-documents",
				data: {
					documentType: "estimate", // TODO: Fix documentType enum value - was "service_estimate"
					documentId: `EST-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`, // TODO: Added missing required documentId field
					documentName: `Service Estimate - ${serviceOrder.serviceNumber}`, // TODO: Added missing required documentName field
					template: "detailed_estimate", // TODO: Added missing required template field with valid enum value
					content: {
						title: `Service Estimate - ${serviceOrder.serviceNumber}`, // TODO: Fixed field structure
					},
					serviceOrder: serviceOrder.id, // TODO: Fixed field name
					customer: customer.id, // TODO: Fixed field name
					status: "generating",
					// TODO: Removed invalid accessLevel field
					// TODO: Removed invalid data field
				},
			})) as PdfDocument; // TODO: Fixed type name

			const pdfContent = this.generateEstimateHTML(serviceOrder, customer);

			await this.payload.update({
				collection: "pdf-documents",
				id: pdfDoc.id,
				data: {
					status: "generated", // TODO: Fixed status value
					content: {
						title: `Service Estimate - ${serviceOrder.serviceNumber}`,
						subtitle: "Generated Estimate",
						customFields: pdfContent, // TODO: Store HTML content properly
					},
					// TODO: Removed invalid fileSize field
				},
			});

			return pdfDoc.id;
		} catch (error) {
			console.error("Error generating service estimate:", error);
			return null;
		}
	}

	// Generate service completion certificate
	async generateCompletionCertificate(
		serviceOrderId: string,
	): Promise<string | null> {
		try {
			const serviceOrder = (await this.payload.findByID({
				collection: "service-orders",
				id: serviceOrderId,
				depth: 2,
			})) as ServiceOrder;

			if (!serviceOrder || serviceOrder.status !== "completed") return null;

			const customer = serviceOrder.customer as Customer;

			const pdfDoc = (await this.payload.create({
				collection: "pdf-documents",
				data: {
					documentType: "completion_certificate", // TODO: Fix documentType if needed
					documentId: `CRT-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`, // TODO: Added missing required documentId field
					documentName: `Service Completion Certificate - ${serviceOrder.serviceNumber}`, // TODO: Added missing required documentName field
					template: "branded_certificate", // TODO: Added missing required template field
					content: {
						title: `Service Completion Certificate - ${serviceOrder.serviceNumber}`, // TODO: Fixed field structure
					},
					serviceOrder: serviceOrder.id, // TODO: Fixed field name
					customer: customer.id, // TODO: Fixed field name
					status: "generating",
					// TODO: Removed invalid accessLevel field
				},
			})) as PdfDocument; // TODO: Fixed type name

			const pdfContent = this.generateCertificateHTML(serviceOrder, customer);

			await this.payload.update({
				collection: "pdf-documents",
				id: pdfDoc.id,
				data: {
					status: "generated", // TODO: Fixed status value for completion certificate
					content: {
						title: `Service Completion Certificate - ${serviceOrder.serviceNumber}`,
						subtitle: "Generated Certificate",
						customFields: pdfContent, // TODO: Store HTML content properly
					},
					// TODO: Removed invalid fileSize field
				},
			});

			return pdfDoc.id;
		} catch (error) {
			console.error("Error generating completion certificate:", error);
			return null;
		}
	}

	// Generate work order for technician
	async generateWorkOrder(serviceOrderId: string): Promise<string | null> {
		try {
			const serviceOrder = (await this.payload.findByID({
				collection: "service-orders",
				id: serviceOrderId,
				depth: 2,
			})) as ServiceOrder;

			if (!serviceOrder) return null;

			const customer = serviceOrder.customer as Customer;

			const pdfDoc = (await this.payload.create({
				collection: "pdf-documents",
				data: {
					documentType: "work_order", // TODO: Fix documentType if needed
					documentId: `WRK-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`, // TODO: Added missing required documentId field
					documentName: `Work Order - ${serviceOrder.serviceNumber}`, // TODO: Added missing required documentName field
					template: "professional_work_order", // TODO: Added missing required template field
					content: {
						title: `Work Order - ${serviceOrder.serviceNumber}`, // TODO: Fixed field structure
					},
					serviceOrder: serviceOrder.id, // TODO: Fixed field name
					customer: customer.id, // TODO: Fixed field name
					status: "generating",
					// TODO: Removed invalid accessLevel field
					// TODO: Removed invalid data field
				},
			})) as PdfDocument;

			const pdfContent = this.generateWorkOrderHTML(serviceOrder, customer);

			await this.payload.update({
				collection: "pdf-documents",
				id: pdfDoc.id,
				data: {
					status: "generated", // TODO: Fixed status value for work order
					content: {
						title: `Work Order - ${serviceOrder.serviceNumber}`,
						subtitle: "Generated Work Order",
						customFields: pdfContent, // TODO: Store HTML content properly
					},
					// TODO: Removed invalid fileSize field
				},
			});

			return pdfDoc.id;
		} catch (error) {
			console.error("Error generating work order:", error);
			return null;
		}
	}

	// HTML template generators (these would be enhanced with proper styling)
	private generateReceiptHTML(
		serviceOrder: ServiceOrder,
		customer: Customer,
	): string {
		return `
<!DOCTYPE html>
<html>
<head>
	<meta charset="utf-8">
	<title>Service Receipt - ${serviceOrder.serviceNumber}</title>
	<style>
		body { font-family: Arial, sans-serif; margin: 40px; }
		.header { text-align: center; margin-bottom: 30px; }
		.info-section { margin-bottom: 20px; }
		.label { font-weight: bold; }
		.total { font-size: 18px; font-weight: bold; margin-top: 20px; }
	</style>
</head>
<body>
	<div class="header">
		<h1>Service Receipt</h1>
		<h2>Service Number: ${serviceOrder.serviceNumber}</h2>
	</div>
	
	<div class="info-section">
		<p><span class="label">Customer:</span> ${customer.name}</p>
		<p><span class="label">Email:</span> ${customer.email}</p>
		<p><span class="label">Phone:</span> ${customer.phone}</p>
	</div>
	
	<div class="info-section">
		<p><span class="label">Service Type:</span> ${serviceOrder.serviceType}</p>
		<p><span class="label">Device:</span> ${serviceOrder.deviceInfo || "N/A"}</p>
		<p><span class="label">Problem:</span> ${serviceOrder.problemDescription || "N/A"}</p>
	</div>
	
	<div class="info-section">
		<p><span class="label">Received Date:</span> ${serviceOrder.receivedDate ? new Date(serviceOrder.receivedDate).toLocaleDateString() : "N/A"}</p>
		<p><span class="label">Completion Date:</span> ${serviceOrder.actualCompletionDate ? new Date(serviceOrder.actualCompletionDate).toLocaleDateString() : "N/A"}</p>
		<p><span class="label">Status:</span> ${serviceOrder.status}</p>
	</div>
	
	<div class="total">
		<p>Total Amount: $${serviceOrder.actualAmount || serviceOrder.estimatedCost || 0}</p>
	</div>
	
	<div class="info-section" style="margin-top: 30px; font-size: 12px; color: #666;">
		<p>Generated on: ${new Date().toLocaleString()}</p>
	</div>
</body>
</html>
		`;
	}

	private generateEstimateHTML(
		serviceOrder: ServiceOrder,
		customer: Customer,
	): string {
		return `
<!DOCTYPE html>
<html>
<head>
	<meta charset="utf-8">
	<title>Service Estimate - ${serviceOrder.serviceNumber}</title>
	<style>
		body { font-family: Arial, sans-serif; margin: 40px; }
		.header { text-align: center; margin-bottom: 30px; }
		.info-section { margin-bottom: 20px; }
		.label { font-weight: bold; }
		.estimate { font-size: 18px; font-weight: bold; margin: 20px 0; color: #d9534f; }
		.approval { border: 2px solid #ddd; padding: 15px; margin-top: 30px; }
	</style>
</head>
<body>
	<div class="header">
		<h1>Service Estimate</h1>
		<h2>Service Number: ${serviceOrder.serviceNumber}</h2>
	</div>
	
	<div class="info-section">
		<p><span class="label">Customer:</span> ${customer.name}</p>
		<p><span class="label">Email:</span> ${customer.email}</p>
		<p><span class="label">Phone:</span> ${customer.phone}</p>
	</div>
	
	<div class="info-section">
		<p><span class="label">Service Type:</span> ${serviceOrder.serviceType}</p>
		<p><span class="label">Device:</span> ${serviceOrder.deviceInfo || "N/A"}</p>
		<p><span class="label">Problem Description:</span> ${serviceOrder.problemDescription || "N/A"}</p>
		<p><span class="label">Priority:</span> ${serviceOrder.priority}</p>
	</div>
	
	<div class="estimate">
		<p>Estimated Cost: $${serviceOrder.estimatedCost || 0}</p>
	</div>
	
	<div class="approval">
		<h3>Customer Approval Required</h3>
		<p>Please review the estimate above and contact us to approve or discuss any concerns.</p>
		<p><span class="label">Expected Completion:</span> ${serviceOrder.expectedCompletionDate ? new Date(serviceOrder.expectedCompletionDate).toLocaleDateString() : "TBD"}</p>
	</div>
	
	<div class="info-section" style="margin-top: 30px; font-size: 12px; color: #666;">
		<p>Generated on: ${new Date().toLocaleString()}</p>
		<p>This estimate is valid for 30 days from the date of generation.</p>
	</div>
</body>
</html>
		`;
	}

	private generateCertificateHTML(
		serviceOrder: ServiceOrder,
		customer: Customer,
	): string {
		return `
<!DOCTYPE html>
<html>
<head>
	<meta charset="utf-8">
	<title>Service Completion Certificate - ${serviceOrder.serviceNumber}</title>
	<style>
		body { font-family: Arial, sans-serif; margin: 40px; text-align: center; }
		.certificate { border: 5px solid #5cb85c; padding: 40px; margin: 20px; }
		.header { margin-bottom: 30px; }
		.title { font-size: 28px; color: #5cb85c; margin-bottom: 20px; }
		.info { text-align: left; margin: 20px 0; }
		.label { font-weight: bold; }
		.signature { margin-top: 50px; }
	</style>
</head>
<body>
	<div class="certificate">
		<div class="header">
			<h1 class="title">Service Completion Certificate</h1>
			<h2>This certifies that the following service has been completed:</h2>
		</div>
		
		<div class="info">
			<p><span class="label">Service Number:</span> ${serviceOrder.serviceNumber}</p>
			<p><span class="label">Customer:</span> ${customer.name}</p>
			<p><span class="label">Service Type:</span> ${serviceOrder.serviceType}</p>
			<p><span class="label">Device:</span> ${serviceOrder.deviceInfo || "N/A"}</p>
			<p><span class="label">Completion Date:</span> ${serviceOrder.actualCompletionDate ? new Date(serviceOrder.actualCompletionDate).toLocaleDateString() : "N/A"}</p>
			<p><span class="label">Final Amount:</span> $${serviceOrder.actualAmount || serviceOrder.estimatedCost || 0}</p>
		</div>
		
		<div class="signature">
			<p>_________________________</p>
			<p>Authorized Signature</p>
			<p style="margin-top: 20px; font-size: 12px;">
				Certificate generated on: ${new Date().toLocaleString()}
			</p>
		</div>
	</div>
</body>
</html>
		`;
	}

	private generateWorkOrderHTML(
		serviceOrder: ServiceOrder,
		customer: Customer,
	): string {
		return `
<!DOCTYPE html>
<html>
<head>
	<meta charset="utf-8">
	<title>Work Order - ${serviceOrder.serviceNumber}</title>
	<style>
		body { font-family: Arial, sans-serif; margin: 40px; }
		.header { background: #f5f5f5; padding: 20px; margin-bottom: 30px; }
		.info-section { margin-bottom: 20px; }
		.label { font-weight: bold; }
		.notes { border: 1px solid #ddd; padding: 15px; margin-top: 20px; }
		.checkboxes { margin-top: 30px; }
		.checkbox-item { margin: 10px 0; }
	</style>
</head>
<body>
	<div class="header">
		<h1>Work Order</h1>
		<h2>Service Number: ${serviceOrder.serviceNumber}</h2>
		<p><span class="label">Priority:</span> ${serviceOrder.priority?.toUpperCase()}</p>
	</div>
	
	<div class="info-section">
		<h3>Customer Information</h3>
		<p><span class="label">Name:</span> ${customer.name}</p>
		<p><span class="label">Email:</span> ${customer.email}</p>
		<p><span class="label">Phone:</span> ${customer.phone}</p>
	</div>
	
	<div class="info-section">
		<h3>Service Details</h3>
		<p><span class="label">Service Type:</span> ${serviceOrder.serviceType}</p>
		<p><span class="label">Device Information:</span> ${serviceOrder.deviceInfo || "N/A"}</p>
		<p><span class="label">Problem Description:</span> ${serviceOrder.problemDescription || "N/A"}</p>
		<p><span class="label">Estimated Cost:</span> $${serviceOrder.estimatedCost || 0}</p>
		<p><span class="label">Expected Completion:</span> ${serviceOrder.expectedCompletionDate ? new Date(serviceOrder.expectedCompletionDate).toLocaleDateString() : "TBD"}</p>
	</div>
	
	<div class="notes">
		<h3>Service Notes</h3>
		<p>${serviceOrder.notes || "No specific notes provided."}</p>
	</div>
	
	<div class="notes">
		<h3>Internal Notes</h3>
		<p>${serviceOrder.internalNotes || "No internal notes."}</p>
	</div>
	
	<div class="checkboxes">
		<h3>Technician Checklist</h3>
		<div class="checkbox-item">☐ Initial diagnosis completed</div>
		<div class="checkbox-item">☐ Customer approval received (if required)</div>
		<div class="checkbox-item">☐ Parts ordered/available</div>
		<div class="checkbox-item">☐ Service work completed</div>
		<div class="checkbox-item">☐ Quality check performed</div>
		<div class="checkbox-item">☐ Customer notification sent</div>
		<div class="checkbox-item">☐ Ready for pickup/delivery</div>
	</div>
	
	<div class="info-section" style="margin-top: 40px;">
		<p><span class="label">Technician Signature:</span> _________________________</p>
		<p><span class="label">Date:</span> _________________________</p>
	</div>
	
	<div style="margin-top: 30px; font-size: 12px; color: #666;">
		<p>Generated on: ${new Date().toLocaleString()}</p>
	</div>
</body>
</html>
		`;
	}
}

// Utility function to get PDF generator instance
export function createPDFGenerator(payload: Payload): PDFGenerator {
	return new PDFGenerator(payload);
}
