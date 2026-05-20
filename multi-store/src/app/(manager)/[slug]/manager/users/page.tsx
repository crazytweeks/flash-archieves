import type { Metadata } from "next";
import { getPayload } from "payload";
import { Suspense } from "react";
import payloadConfig from "@/payload.config";
import UsersFilters from "./components/UsersFilters";
import UsersTable from "./components/UsersTable";
import UsersStatsCard from "./statsCard";
import UsersHeader from "./usersHeader";

export const metadata: Metadata = {
	title: "Users - Manager",
	description: "Manage users, customers, technicians and service users",
};

interface UsersPageProps {
	searchParams: Promise<{
		search?: string;
		role?: string;
		status?: string;
		page?: string;
		limit?: string;
	}>;
}

async function getUsersData(params: {
	search?: string;
	role?: string;
	status?: string;
	page?: string;
	limit?: string;
}) {
	try {
		const payload = await getPayload({ config: payloadConfig });

		// In a real application, you would fetch users from Payload
		// Example: const users = await payload.find({ collection: 'service-users' });
		// For now, we'll filter mock data based on search params
		const { search } = params;

		const customers = await payload.find({
			collection: "customers",
			where: {
				or: [
					...(search
						? [
								{ name: { contains: search } },
								{ email: { contains: search } },
								{ phone: { contains: search } },
							]
						: []),
				],
			},
		});

		const serviceUsers = await payload.find({
			collection: "service-users",
			where: {
				or: [
					...(search
						? [
								{ name: { contains: search } },
								{ email: { contains: search } },
								{ phone: { contains: search } },
							]
						: []),
				],
			},
		});

		const vendors = await payload.find({
			collection: "vendors",
			where: {
				or: [
					...(search
						? [
								{ name: { contains: search } },
								{ email: { contains: search } },
								{ code: { contains: search } },
							]
						: []),
				],
			},
		});

		let filteredUsers = [
			...customers.docs,
			...serviceUsers.docs,
			...vendors.docs,
		];

		if (search) {
			filteredUsers = filteredUsers.filter(
				(user) =>
					user.name.toLowerCase().includes(search.toLowerCase()) ||
					user.email?.toLowerCase().includes(search.toLowerCase()) ||
					user.phone?.toLowerCase().includes(search.toLowerCase()),
			);
		}

		// if (role && role !== "all") {
		// 	filteredUsers = filteredUsers.filter((user) =>  user.role === role);
		// }

		// if (status && status !== "all") {
		// 	filteredUsers = filteredUsers.filter((user) => user.status === status);
		// }

		return filteredUsers;
	} catch (error) {
		console.error("Error fetching users:", error);
		return []; // Fallback to empty array
	}
}

export default async function UsersPage({ searchParams }: UsersPageProps) {
	const params = await searchParams;
	const users = await getUsersData(params);

	return (
		<div className="space-y-6" style={{ viewTransitionName: "users-page" }}>
			{/* Header */}
			<UsersHeader />

			{/* Stats Cards */}
			<Suspense
				fallback={<div className="h-32 bg-gray-100 rounded-lg animate-pulse" />}
			>
				<UsersStatsCard />
			</Suspense>

			{/* Filters */}
			<UsersFilters />

			{/* Users Table */}
			<Suspense
				fallback={<div className="h-96 bg-gray-100 rounded-lg animate-pulse" />}
			>
				<UsersTable users={users} />
			</Suspense>
		</div>
	);
}
