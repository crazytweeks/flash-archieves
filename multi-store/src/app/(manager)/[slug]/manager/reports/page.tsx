import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Select, SelectItem } from "@heroui/select";
import {
	BarChart3,
	Calendar,
	DollarSign,
	Download,
	FileText,
	PieChart,
	TrendingDown,
	TrendingUp,
	Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
	title: "Reports - Manager",
	description: "Analytics and reporting dashboard",
};

export default function ReportsPage() {
	// Mock data - replace with actual analytics data
	const reportMetrics = [
		{
			title: "Total Revenue",
			value: "$24,580",
			change: "+12.5%",
			changeType: "increase",
			icon: DollarSign,
			color: "success",
		},
		{
			title: "Service Orders",
			value: "156",
			change: "+8.2%",
			changeType: "increase",
			icon: FileText,
			color: "primary",
		},
		{
			title: "Active Customers",
			value: "89",
			change: "-2.1%",
			changeType: "decrease",
			icon: Users,
			color: "warning",
		},
		{
			title: "Avg. Resolution Time",
			value: "2.3 days",
			change: "-15%",
			changeType: "increase", // Decrease in time is good
			icon: Calendar,
			color: "success",
		},
	];

	const recentReports = [
		{
			id: "1",
			name: "Monthly Service Report",
			type: "Service Performance",
			generatedAt: "2024-01-15",
			status: "ready",
		},
		{
			id: "2",
			name: "Customer Satisfaction Survey",
			type: "Customer Analysis",
			generatedAt: "2024-01-14",
			status: "ready",
		},
		{
			id: "3",
			name: "Revenue Analysis Q4",
			type: "Financial Report",
			generatedAt: "2024-01-13",
			status: "processing",
		},
	];

	const reportTypes = [
		{
			title: "Service Performance Report",
			description:
				"Detailed analysis of service orders, completion rates, and performance metrics",
			icon: BarChart3,
			color: "primary",
		},
		{
			title: "Financial Summary",
			description: "Revenue analysis, profit margins, and financial trends",
			icon: DollarSign,
			color: "success",
		},
		{
			title: "Customer Analytics",
			description:
				"Customer satisfaction, retention rates, and behavior analysis",
			icon: Users,
			color: "secondary",
		},
		{
			title: "Inventory Report",
			description: "Stock levels, usage patterns, and inventory optimization",
			icon: PieChart,
			color: "warning",
		},
	];

	const getMetricIcon = (changeType: string) => {
		return changeType === "increase" ? (
			<TrendingUp className="h-4 w-4" />
		) : (
			<TrendingDown className="h-4 w-4" />
		);
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "ready":
				return "success";
			case "processing":
				return "warning";
			case "failed":
				return "danger";
			default:
				return "default";
		}
	};

	return (
		<div
			className="p-6 max-w-7xl mx-auto"
			style={{ viewTransitionName: "reports-page" }}
		>
			{/* Header */}
			<div className="flex items-center justify-between mb-8">
				<div>
					<h1 className="text-3xl font-bold text-foreground">
						Reports & Analytics
					</h1>
					<p className="text-default-500 mt-1">
						View insights and generate business reports
					</p>
				</div>
				<div className="flex gap-3">
					<Select
						placeholder="Time Period"
						className="w-48"
						defaultSelectedKeys={["30days"]}
					>
						<SelectItem key="7days">Last 7 Days</SelectItem>
						<SelectItem key="30days">Last 30 Days</SelectItem>
						<SelectItem key="90days">Last 3 Months</SelectItem>
						<SelectItem key="1year">Last Year</SelectItem>
					</Select>
				</div>
			</div>

			{/* Key Metrics */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				{reportMetrics.map((metric) => {
					const Icon = metric.icon;
					return (
						<Card key={metric.title}>
							<CardBody className="p-6">
								<div className="flex items-center justify-between mb-2">
									<Icon className={`h-5 w-5 text-${metric.color}`} />
									<Chip
										size="sm"
										variant="flat"
										color={metric.color as any}
										startContent={getMetricIcon(metric.changeType)}
									>
										{metric.change}
									</Chip>
								</div>
								<div className="space-y-1">
									<p className="text-2xl font-bold text-foreground">
										{metric.value}
									</p>
									<p className="text-sm text-default-500">{metric.title}</p>
								</div>
							</CardBody>
						</Card>
					);
				})}
			</div>

			{/* Content Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Report Types */}
				<Card>
					<CardHeader>
						<h2 className="text-xl font-semibold">Generate Reports</h2>
					</CardHeader>
					<CardBody className="pt-0">
						<div className="space-y-4">
							{reportTypes.map((report) => {
								const Icon = report.icon;
								return (
									<div
										key={report.title}
										className="p-4 border border-divider rounded-lg hover:bg-content2 transition-colors"
									>
										<div className="flex items-start gap-4">
											<div className={`p-2 bg-${report.color}/20 rounded-lg`}>
												<Icon className={`h-5 w-5 text-${report.color}`} />
											</div>
											<div className="flex-1">
												<h3 className="font-medium text-foreground mb-1">
													{report.title}
												</h3>
												<p className="text-sm text-default-500 mb-3">
													{report.description}
												</p>
												<Button
													size="sm"
													color={report.color as any}
													variant="flat"
												>
													Generate Report
												</Button>
											</div>
										</div>
									</div>
								);
							})}
						</div>
					</CardBody>
				</Card>

				{/* Recent Reports */}
				<Card>
					<CardHeader className="pb-3">
						<div className="flex items-center justify-between">
							<h2 className="text-xl font-semibold">Recent Reports</h2>
							<Button
								as={Link}
								href="/reports/history"
								variant="light"
								size="sm"
							>
								View All
							</Button>
						</div>
					</CardHeader>
					<CardBody className="pt-0">
						<div className="space-y-4">
							{recentReports.map((report) => (
								<div
									key={report.id}
									className="flex items-center justify-between p-4 bg-default-50 rounded-lg"
								>
									<div className="flex-1">
										<h3 className="font-medium text-foreground">
											{report.name}
										</h3>
										<p className="text-sm text-default-500 mb-2">
											{report.type} • Generated on{" "}
											{new Date(report.generatedAt).toLocaleDateString()}
										</p>
										<Chip
											size="sm"
											color={getStatusColor(report.status)}
											variant="flat"
										>
											{report.status}
										</Chip>
									</div>
									<div className="flex gap-2">
										{report.status === "ready" ? (
											<Button
												size="sm"
												variant="light"
												startContent={<Download className="h-4 w-4" />}
											>
												Download
											</Button>
										) : (
											<Button size="sm" variant="light" isDisabled>
												Processing...
											</Button>
										)}
									</div>
								</div>
							))}
						</div>

						{recentReports.length === 0 && (
							<div className="text-center py-8 text-default-500">
								<BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
								<p>No reports generated yet</p>
							</div>
						)}
					</CardBody>
				</Card>
			</div>

			{/* Quick Actions */}
			<Card className="mt-6">
				<CardHeader>
					<h2 className="text-xl font-semibold">Quick Actions</h2>
				</CardHeader>
				<CardBody className="pt-0">
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<Button
							variant="flat"
							color="primary"
							fullWidth
							startContent={<BarChart3 className="h-4 w-4" />}
						>
							Export All Data
						</Button>
						<Button
							variant="flat"
							color="secondary"
							fullWidth
							startContent={<Calendar className="h-4 w-4" />}
						>
							Schedule Report
						</Button>
						<Button
							variant="flat"
							color="success"
							fullWidth
							startContent={<FileText className="h-4 w-4" />}
						>
							Custom Report Builder
						</Button>
					</div>
				</CardBody>
			</Card>
		</div>
	);
}
