import configPromise from "@payload-config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPayload } from "payload";
import ServiceDetailsClient from "@/components/ServiceDetailsClient";
import type { Customer } from "@/payload-types";

interface ServiceDetailsPageProps {
	params: Promise<{
		id: string;
		slug: string;
	}>;
}

export async function generateMetadata({
	params,
}: ServiceDetailsPageProps): Promise<Metadata> {
	const { id } = await params;
	return {
		title: `Service Order ${id} - Manager`,
		description: `Service order details and management`,
	};
}

export default async function ServiceDetailsPage({
	params,
}: ServiceDetailsPageProps) {
	const { id, slug } = await params;

	const payload = await getPayload({ config: configPromise });

	try {
		// Fetch the service order
		const serviceOrder = await payload.findByID({
			collection: "service-orders",
			id,
		});

		if (!serviceOrder) {
			notFound();
		}

		// Get customer details if customer is populated
		let customer: Customer | null = null;
		if (
			typeof serviceOrder.customer === "object" &&
			serviceOrder.customer?.id
		) {
			customer = serviceOrder.customer;
		} else if (typeof serviceOrder.customer === "string") {
			customer = await payload.findByID({
				collection: "customers",
				id: serviceOrder.customer,
			});
		}

		// Get assigned technician if populated
		let assignedTo = null;
		if (
			typeof serviceOrder.assignedTo === "object" &&
			serviceOrder.assignedTo?.id
		) {
			assignedTo = serviceOrder.assignedTo;
		} else if (typeof serviceOrder.assignedTo === "string") {
			assignedTo = await payload.findByID({
				collection: "service-users",
				id: serviceOrder.assignedTo,
			});
		}

		// Fetch all customers and service users for the edit modal
		const customers = await payload.find({
			collection: "customers",
			limit: 1000,
		});

		const serviceUsers = await payload.find({
			collection: "service-users",
			limit: 1000,
		});

		return (
			<ServiceDetailsClient
				initialServiceOrder={{
					...serviceOrder,
					customer: customer ?? serviceOrder.customer,
					assignedTo: assignedTo || serviceOrder.assignedTo,
				}}
				initialCustomers={customers.docs}
				initialServiceUsers={serviceUsers.docs}
				slug={slug}
			/>
		);
	} catch (error) {
		console.error("Error fetching service order:", error);
		notFound();
	}
}
