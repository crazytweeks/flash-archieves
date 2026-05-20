import { Card, CardBody } from "@heroui/card";
import { AlertCircle, CheckCircle, Clock, FileText } from "lucide-react";

interface ServiceStatsProps {
	stats: {
		totalOrders: number;
		inProgress: number;
		pendingApproval: number;
		completed: number;
	};
}

export default function ServiceStats({ stats }: ServiceStatsProps) {
	const statItems = [
		{
			title: "Total Orders",
			value: stats.totalOrders,
			icon: FileText,
			color: "text-primary",
			bgColor: "bg-primary/10",
		},
		{
			title: "In Progress",
			value: stats.inProgress,
			icon: Clock,
			color: "text-warning",
			bgColor: "bg-warning/10",
		},
		{
			title: "Pending Approval",
			value: stats.pendingApproval,
			icon: AlertCircle,
			color: "text-danger",
			bgColor: "bg-danger/10",
		},
		{
			title: "Completed",
			value: stats.completed,
			icon: CheckCircle,
			color: "text-success",
			bgColor: "bg-success/10",
		},
	];

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
			{statItems.map((item, index) => {
				const IconComponent = item.icon;
				return (
					<Card key={`stat-${item.title}-${index}`}>
						<CardBody className="flex flex-row items-center justify-between p-6">
							<div>
								<p className="text-sm text-default-500 mb-1">{item.title}</p>
								<p className="text-2xl font-bold text-foreground">
									{item.value}
								</p>
							</div>
							<div className={`p-3 rounded-full ${item.bgColor}`}>
								<IconComponent className={`h-6 w-6 ${item.color}`} />
							</div>
						</CardBody>
					</Card>
				);
			})}
		</div>
	);
}
