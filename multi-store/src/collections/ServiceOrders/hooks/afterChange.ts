import type { CollectionAfterChangeHook, Payload } from "payload";
import type { Customer, ServiceOrder } from "@/payload-types";

// Hook to handle service order status changes and trigger notifications
export const afterServiceOrderChange: CollectionAfterChangeHook<
	ServiceOrder
> = async ({ doc, previousDoc, operation, req }) => {
	try {
		const payload = req.payload;

		// Check if this is a status change
		const statusChanged = previousDoc && doc.status !== previousDoc.status;

		// Auto-assign technician based on workflow and availability
		if (
			operation === "create" ||
			(statusChanged && doc.status === "in-progress") // TODO: Review auto-assignment logic - was using invalid "diagnosed" status
		) {
			await autoAssignTechnician(doc, payload);
		}

		// Handle status change notifications
		if (statusChanged) {
			await handleStatusChangeNotification(doc, previousDoc, payload);
		}

		// Handle new service order notifications
		if (operation === "create") {
			await handleNewServiceOrderNotification(doc, payload);
		}

		// Update account ledger for financial tracking
		if (
			statusChanged &&
			(doc.status === "completed" || doc.status === "delivered")
		) {
			await updateAccountLedger(doc, payload);
		}
	} catch (error) {
		console.error("Error in service order change hook:", error);
		// Don't throw error to avoid blocking the operation
	}

	return doc;
};

// Auto-assign technician based on skills and workload
async function autoAssignTechnician(doc: ServiceOrder, payload: Payload) {
	if (doc.assignedTo || !doc.workflow) {
		return; // Already assigned or no workflow
	}

	try {
		// Get workflow to understand required skills
		const workflow = await payload.findByID({
			collection: "service-workflows",
			id: doc.workflow as string,
		});

		if (!workflow) return;

		// Find available technicians with required skills
		const { docs: technicians } = await payload.find({
			collection: "service-users",
			where: {
				and: [
					{ isActive: { equals: true } },
					{ currentWorkload: { less_than: 10 } }, // Not overloaded
				],
			},
			sort: "currentWorkload", // Assign to least busy first
		});

		// Simple assignment logic - can be enhanced with skill matching
		if (technicians.length > 0) {
			const assignedTechnician = technicians[0];

			// Update service order with assigned technician
			await payload.update({
				collection: "service-orders",
				id: doc.id,
				data: {
					assignedTo: assignedTechnician.id,
					status: "assigned",
				},
			});

			// Update technician workload
			await payload.update({
				collection: "service-users",
				id: assignedTechnician.id,
				data: {
					currentWorkload: (assignedTechnician.currentWorkload || 0) + 1,
				},
			});
		}
	} catch (error) {
		console.error("Error auto-assigning technician:", error);
	}
}

// Handle status change notifications
async function handleStatusChangeNotification(
	doc: ServiceOrder,
	previousDoc: ServiceOrder,
	payload: Payload,
) {
	try {
		// Find appropriate notification template
		const { docs: templates } = await payload.find({
			collection: "notification-templates",
			where: {
				and: [
					{ isActive: { equals: true } },
					{ trigger: { equals: "status_changed" } },
				],
			},
		});

		if (templates.length === 0) return;

		const template = templates[0];

		// Get customer information
		const customer = await payload.findByID({
			collection: "customers",
			id: doc.customer as string,
		});

		if (!customer) return;

		// Prepare notification variables
		const variables = {
			customerName: customer.name,
			serviceNumber: doc.serviceNumber,
			previousStatus: previousDoc.status,
			currentStatus: doc.status,
			deviceInfo: doc.deviceInfo,
			estimatedCompletion: doc.expectedCompletionDate,
		};

		// Queue notification
		await payload.create({
			collection: "notification-queue",
			data: {
				template: template.id,
				serviceOrder: doc.id,
				customer: customer.id,
				type: template.type === "in_app" ? "push" : template.type, // TODO: Fix notification type mapping - in_app should be supported
				recipient: getCustomerNotificationAddress(
					customer,
					template.type as string,
				),
				subject: processTemplate(template.content?.subject || "", variables),
				content: processTemplate(
					JSON.stringify(template.content?.body) || "",
					variables,
				), // TODO: Fix processTemplate to handle rich text properly
				status: "pending",
				variables,
				scheduledFor: new Date().toISOString(),
			},
		});
	} catch (error) {
		console.error("Error handling status change notification:", error);
	}
}

// Handle new service order notifications
async function handleNewServiceOrderNotification(
	doc: ServiceOrder,
	payload: Payload,
) {
	try {
		// Find appropriate notification template
		const { docs: templates } = await payload.find({
			collection: "notification-templates",
			where: {
				and: [
					{ isActive: { equals: true } },
					{ trigger: { equals: "order_created" } },
				],
			},
		});

		if (templates.length === 0) return;

		const template = templates[0];

		// Get customer information
		const customer = await payload.findByID({
			collection: "customers",
			id: doc.customer as string,
		});

		if (!customer) return;

		// Prepare notification variables
		const variables = {
			customerName: customer.name,
			serviceNumber: doc.serviceNumber,
			serviceType: doc.serviceType,
			deviceInfo: doc.deviceInfo,
			problemDescription: doc.problemDescription,
			priority: doc.priority,
			expectedCompletionDate: doc.expectedCompletionDate,
		};

		// Queue notification
		await payload.create({
			collection: "notification-queue",
			data: {
				template: template.id,
				serviceOrder: doc.id,
				customer: customer.id,
				type: template.type === "in_app" ? "push" : template.type, // TODO: Fix notification type mapping - in_app should be supported
				recipient: getCustomerNotificationAddress(
					customer,
					template.type as string,
				),
				subject: processTemplate(template.content?.subject || "", variables),
				content: processTemplate(
					JSON.stringify(template.content?.body) || "",
					variables,
				), // TODO: Fix processTemplate to handle rich text properly
				status: "pending",
				variables,
				scheduledFor: new Date().toISOString(),
			},
		});
	} catch (error) {
		console.error("Error handling new service order notification:", error);
	}
}

// Update account ledger for financial tracking
async function updateAccountLedger(doc: ServiceOrder, payload: Payload) {
	try {
		if (!doc.estimatedCost || doc.estimatedCost <= 0) return;

		// Create account ledger entry for service completion
		await payload.create({
			collection: "account-ledger",
			data: {
				accountType: "customer",
				accountId:
					typeof doc.customer === "string" ? doc.customer : doc.customer.id, // TODO: Added missing required accountId field
				referenceType: "service-order",
				referenceId: doc.id,
				transactionType: "charge", // TODO: Was using invalid "service_charge" - review if specific service charge type needed
				amount: doc.estimatedCost,
				description: `Service charge for ${doc.serviceNumber} - ${doc.deviceInfo}`,
				transactionDate: new Date().toISOString(), // TODO: Added missing required transactionDate field
				dueDate: new Date().toISOString(),
				status: "pending",
			},
		});
	} catch (error) {
		console.error("Error updating account ledger:", error);
	}
}

// Helper function to get customer notification address based on type
function getCustomerNotificationAddress(
	customer: Customer,
	type: string,
): string {
	switch (type) {
		case "email":
			return customer.email || "";
		case "sms":
			return customer.phone || "";
		default:
			return customer.email || customer.phone || "";
	}
}

// Helper function to process template variables
function processTemplate(
	template: string,
	variables: Record<string, unknown>,
): string {
	let processed = template;

	Object.entries(variables).forEach(([key, value]) => {
		const placeholder = `{{${key}}}`;
		processed = processed.replace(
			new RegExp(placeholder, "g"),
			String(value || ""),
		);
	});

	return processed;
}
