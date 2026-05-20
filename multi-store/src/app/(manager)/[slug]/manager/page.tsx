import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Progress } from "@heroui/progress";
import configPromise from "@payload-config";
import {
	CheckCircle,
	Clock,
	FileText,
	Plus,
	TrendingUp,
	Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPayload } from "payload";

export const metadata: Metadata = {
	title: "Manager Dashboard",
	description: "Service management dashboard and overview",
};

export default async function ManagerDashboard() {
	const payload = await getPayload({ config: configPromise });

	// Fetch recent service orders
	const { docs: recentOrders } = await payload.find({
		collection: "service-orders",
		limit: 5,
		sort: "-createdAt",
	});

	// Fetch dashboard statistics
	const { totalDocs: totalOrders } = await payload.find({
		collection: "service-orders",
		limit: 0,
	});

	const { totalDocs: pendingOrders } = await payload.find({
		collection: "service-orders",
		where: {
			status: {
				equals: "pending",
			},
		},
		limit: 0,
	});

	const { totalDocs: completedOrders } = await payload.find({
		collection: "service-orders",
		where: {
			status: {
				equals: "completed",
			},
		},
		limit: 0,
	});

	const { totalDocs: totalUsers } = await payload.find({
		collection: "service-users",
		limit: 0,
	});

	const stats = [
		{
			title: "Total Orders",
			value: totalOrders,
			change: "+12%",
			icon: FileText,
			color: "primary" as const,
		},
		{
			title: "Pending Orders",
			value: pendingOrders,
			change: "-5%",
			icon: Clock,
			color: "warning" as const,
		},
		{
			title: "Completed Orders",
			value: completedOrders,
			change: "+18%",
			icon: CheckCircle,
			color: "success" as const,
		},
		{
			title: "Service Users",
			value: totalUsers,
			change: "+8%",
			icon: Users,
			color: "secondary" as const,
		},
	];

	const getStatusColor = (status: string) => {
		switch (status) {
			case "pending":
				return "warning";
			case "in-progress":
				return "primary";
			case "completed":
				return "success";
			case "cancelled":
				return "danger";
			default:
				return "default";
		}
	};

	const getStatusProgress = (status: string) => {
		switch (status) {
			case "pending":
				return 25;
			case "in-progress":
				return 60;
			case "completed":
				return 100;
			case "cancelled":
				return 0;
			default:
				return 0;
		}
	};

	return (
		<div
			className="p-6 max-w-7xl mx-auto"
			style={{ viewTransitionName: "manager-dashboard" }}
		>
			<div className="flex items-center justify-between mb-8">
				<div>
					<h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
					<p className="text-default-500 mt-1">
						Welcome back! Here's what's happening with your services.
					</p>
				</div>
				<Button
					as={Link}
					href="/services/new"
					color="primary"
					startContent={<Plus className="h-4 w-4" />}
				>
					New Service Order
				</Button>
			</div>

			{/* Stats Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				{stats.map((stat) => {
					const Icon = stat.icon;
					return (
						<Card key={stat.title}>
							<CardBody className="p-6">
								<div className="flex items-center justify-between mb-2">
									<Icon className={`h-5 w-5 text-${stat.color}-500`} />
									<Chip size="sm" variant="flat" color={stat.color}>
										{stat.change}
									</Chip>
								</div>
								<div className="space-y-1">
									<p className="text-2xl font-bold text-foreground">
										{stat.value}
									</p>
									<p className="text-sm text-default-500">{stat.title}</p>
								</div>
							</CardBody>
						</Card>
					);
				})}
			</div>

			{/* Main Content Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Recent Orders */}
				<div className="lg:col-span-2">
					<Card>
						<CardHeader className="pb-3">
							<div className="flex items-center justify-between">
								<h2 className="text-xl font-semibold">Recent Service Orders</h2>
								<Button as={Link} href="/services" variant="light" size="sm">
									View All
								</Button>
							</div>
						</CardHeader>
						<CardBody className="pt-0">
							<div className="space-y-4">
								{recentOrders.map((order) => (
									<div
										key={order.id}
										className="flex items-center justify-between p-4 bg-default-50 rounded-lg"
									>
										<div className="flex-1">
											<div className="flex items-center gap-3 mb-2">
												<h3 className="font-medium text-foreground">
													{order.problemDescription ||
														`Order #${order.serviceNumber}`}
												</h3>
												<Chip
													size="sm"
													color={getStatusColor(order.status)}
													variant="flat"
												>
													{order.status}
												</Chip>
											</div>
											<div className="flex items-center gap-4 text-sm text-default-500">
												<span>
													{typeof order.customer === "object" &&
													order.customer?.name
														? order.customer.name
														: "Unknown Customer"}
												</span>
												<span>•</span>
												<span>
													{new Date(order.createdAt).toLocaleDateString()}
												</span>
											</div>
											<Progress
												value={getStatusProgress(order.status)}
												color={getStatusColor(order.status)}
												size="sm"
												className="mt-2 max-w-md"
											/>
										</div>
										<Button
											as={Link}
											href={`/services/${order.id}`}
											variant="light"
											size="sm"
										>
											View
										</Button>
									</div>
								))}
								{recentOrders.length === 0 && (
									<div className="text-center py-8 text-default-500">
										<FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
										<p>No service orders yet</p>
									</div>
								)}
							</div>
						</CardBody>
					</Card>
				</div>

				{/* Quick Actions */}
				<div className="space-y-6">
					<Card>
						<CardHeader>
							<h2 className="text-xl font-semibold">Quick Actions</h2>
						</CardHeader>
						<CardBody className="pt-0">
							<div className="space-y-3">
								<Button
									as={Link}
									href="/services/new"
									variant="flat"
									color="primary"
									fullWidth
									startContent={<Plus className="h-4 w-4" />}
								>
									Create Service Order
								</Button>
								<Button
									as={Link}
									href="/users/new"
									variant="flat"
									color="secondary"
									fullWidth
									startContent={<Users className="h-4 w-4" />}
								>
									Add Service User
								</Button>
								<Button
									as={Link}
									href="/reports"
									variant="flat"
									color="success"
									fullWidth
									startContent={<TrendingUp className="h-4 w-4" />}
								>
									View Reports
								</Button>
							</div>
						</CardBody>
					</Card>

					<Card>
						<CardHeader>
							<h2 className="text-xl font-semibold">System Status</h2>
						</CardHeader>
						<CardBody className="pt-0">
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<span className="text-sm">Services Running</span>
									<div className="flex items-center gap-2">
										<div className="w-2 h-2 bg-success rounded-full"></div>
										<span className="text-sm text-success">Online</span>
									</div>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-sm">Database</span>
									<div className="flex items-center gap-2">
										<div className="w-2 h-2 bg-success rounded-full"></div>
										<span className="text-sm text-success">Connected</span>
									</div>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-sm">Payment Gateway</span>
									<div className="flex items-center gap-2">
										<div className="w-2 h-2 bg-warning rounded-full"></div>
										<span className="text-sm text-warning">Checking</span>
									</div>
								</div>
							</div>
						</CardBody>
					</Card>
				</div>
			</div>
		</div>
	);
}
