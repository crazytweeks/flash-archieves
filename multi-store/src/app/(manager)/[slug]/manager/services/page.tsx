import configPromise from "@payload-config";
import type { Metadata } from "next";
import { getPayload, type PaginatedDocs } from "payload";
import { Suspense } from "react";
import type {
	Customer,
	ServiceOrder,
	ServiceUser,
	ServiceWorkflow,
} from "@/payload-types";
import ServiceFilters from "./components/ServiceFilters";
import ServiceHeader from "./components/ServiceHeader";
import ServiceStats from "./components/ServiceStats";
import ServiceTable from "./components/ServiceTable";

export const metadata: Metadata = {
	title: "Service Management - Manager",
	description: "Manage service orders, workflows, and customer requests",
};

interface ServicesPageProps {
	searchParams: Promise<{
		search?: string;
		status?: string;
		priority?: string;
		serviceType?: string;
		workflow?: string;
		assignedTo?: string;
		dateFrom?: string;
		dateTo?: string;
		page?: string;
		limit?: string;
	}>;
}

interface ReturnType {
	serviceOrders: PaginatedDocs<ServiceOrder>;
	serviceUsers: ServiceUser[];
	serviceWorkflows: ServiceWorkflow[];
	customers: Customer[];
}

async function getServiceData(params: {
	search?: string;
	status?: string;
	priority?: string;
	serviceType?: string;
	workflow?: string;
	assignedTo?: string;
	dateFrom?: string;
	dateTo?: string;
	page?: string;
	limit?: string;
}): Promise<Partial<ReturnType>> {
	try {
		const payload = await getPayload({ config: await configPromise });

		// Get service orders from Payload
		const serviceOrdersResult = await payload.find({
			collection: "service-orders",
			limit: params.limit ? Number.parseInt(params.limit) : 50,
			page: params.page ? Number.parseInt(params.page) : 1,
			where: {
				and: [
					...(params.search
						? [
								{
									or: [
										{ serviceNumber: { like: params.search } },
										{ deviceInfo: { like: params.search } },
										{ problemDescription: { like: params.search } },
									],
								},
							]
						: []),
					...(params.status ? [{ status: { equals: params.status } }] : []),
					...(params.priority
						? [{ priority: { equals: params.priority } }]
						: []),
					...(params.serviceType
						? [{ serviceType: { equals: params.serviceType } }]
						: []),
					...(params.workflow
						? [{ workflow: { equals: params.workflow } }]
						: []),
					...(params.assignedTo
						? [{ assignedTo: { equals: params.assignedTo } }]
						: []),
					...(params.dateFrom
						? [{ createdAt: { greater_than_equal: params.dateFrom } }]
						: []),
					...(params.dateTo
						? [{ createdAt: { less_than_equal: params.dateTo } }]
						: []),
				],
			},
			sort: "-createdAt",
		});

		// Get filter options from collections
		const [serviceUsers, serviceWorkflows, customers] = await Promise.all([
			payload.find({
				collection: "service-users",
				limit: 100,
				sort: "name",
			}),
			payload.find({
				collection: "service-workflows",
				limit: 100,
				sort: "name",
			}),
			payload.find({
				collection: "customers",
				limit: 1000,
				sort: "name",
			}),
		]);

		return {
			serviceOrders: serviceOrdersResult,
			serviceUsers: serviceUsers.docs,
			serviceWorkflows: serviceWorkflows.docs,
			customers: customers.docs,
		};
	} catch (error) {
		console.error("Error fetching service data:", error);
		// Return empty data structure on error
		return {};
	}
}

async function getServiceStats() {
	try {
		const payload = await getPayload({ config: await configPromise });

		// Get service statistics
		const [totalOrders, inProgress, pendingApproval, completed] =
			await Promise.all([
				payload.count({ collection: "service-orders" }),
				payload.count({
					collection: "service-orders",
					where: { status: { in: ["in-progress", "in-repair"] } },
				}),
				payload.count({
					collection: "service-orders",
					where: { status: { equals: "awaiting-approval" } },
				}),
				payload.count({
					collection: "service-orders",
					where: { status: { equals: "completed" } },
				}),
			]);

		return {
			totalOrders: totalOrders.totalDocs,
			inProgress: inProgress.totalDocs,
			pendingApproval: pendingApproval.totalDocs,
			completed: completed.totalDocs,
		};
	} catch (error) {
		console.error("Error fetching service stats:", error);
		return {
			totalOrders: 0,
			inProgress: 0,
			pendingApproval: 0,
			completed: 0,
		};
	}
}

export default async function ServicesPage({
	searchParams,
}: ServicesPageProps) {
	const params = await searchParams;
	const [serviceData, stats] = await Promise.all([
		getServiceData(params),
		getServiceStats(),
	]);

	return (
		<div className="space-y-6" style={{ viewTransitionName: "services-page" }}>
			{/* Header */}
			<ServiceHeader
				workflows={serviceData.serviceWorkflows}
				customers={serviceData.customers}
				serviceUsers={serviceData.serviceUsers}
			/>

			{/* Stats */}
			<Suspense
				fallback={
					<div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-32 bg-gray-100 rounded-lg animate-pulse" />
				}
			>
				<ServiceStats stats={stats} />
			</Suspense>

			{/* Filters */}
			<ServiceFilters workflows={serviceData.serviceWorkflows} />

			{/* Service Orders Table */}
			<Suspense
				fallback={<div className="h-96 bg-gray-100 rounded-lg animate-pulse" />}
			>
				<ServiceTable
					serviceOrders={serviceData.serviceOrders as unknown as any}
				/>
			</Suspense>
		</div>
	);
}
