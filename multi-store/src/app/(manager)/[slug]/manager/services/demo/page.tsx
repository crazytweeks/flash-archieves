import {
	Calendar,
	CheckCircle,
	ChevronLeft,
	Clock,
	DollarSign,
	User,
} from "lucide-react";
import Link from "next/link";

// Mock service order data - in real app, fetch based on ID
const mockServiceOrder = {
	id: "1",
	serviceNumber: "SRV-20240816-001",
	status: "in-progress",
	priority: "high",
	createdDate: "2024-08-16T09:00:00Z",
	updatedDate: "2024-08-16T14:30:00Z",
	estimatedCost: 250,
	actualAmount: null,
	customer: {
		name: "John Smith",
		email: "john.smith@email.com",
		phone: "+1 (555) 123-4567",
	},
	device: {
		brand: "Apple",
		model: "iPhone 14 Pro",
		serialNumber: "F2LW4N1PQ6L3",
		imei: "359853090124582",
		color: "Space Black",
		storage: "256GB",
	},
	serviceType: "repair",
	issueDescription:
		"Device not charging properly. Battery drains quickly. Customer reports that the device gets very hot during charging.",
	assignedTo: {
		name: "Mike Johnson",
		id: "tech-001",
		avatar: null,
	},
	workflow: {
		currentStep: "diagnosis",
		steps: [
			{ name: "received", status: "completed", date: "2024-08-16T09:00:00Z" },
			{
				name: "diagnosis",
				status: "in-progress",
				date: "2024-08-16T10:30:00Z",
			},
			{ name: "parts-ordering", status: "pending", date: null },
			{ name: "repair", status: "pending", date: null },
			{ name: "testing", status: "pending", date: null },
			{ name: "customer-approval", status: "pending", date: null },
			{ name: "completed", status: "pending", date: null },
		],
	},
	notes: [
		{
			id: "1",
			author: "Mike Johnson",
			date: "2024-08-16T14:30:00Z",
			content:
				"Initial diagnosis complete. Battery and charging port need replacement. Customer informed about cost estimate.",
			type: "technician",
		},
		{
			id: "2",
			author: "System",
			date: "2024-08-16T10:30:00Z",
			content: "Service assigned to Mike Johnson",
			type: "system",
		},
	],
	partsRequired: [
		{
			name: "iPhone 14 Pro Battery",
			sku: "IP14P-BAT-001",
			cost: 89,
			status: "pending-order",
		},
		{
			name: "Lightning Port Assembly",
			sku: "IP14P-PORT-001",
			cost: 45,
			status: "pending-order",
		},
	],
};

const statusColors = {
	received: "bg-blue-100 text-blue-800",
	assigned: "bg-indigo-100 text-indigo-800",
	"in-progress": "bg-orange-100 text-orange-800",
	"awaiting-approval": "bg-yellow-100 text-yellow-800",
	approved: "bg-green-100 text-green-800",
	completed: "bg-green-100 text-green-800",
	"on-hold": "bg-gray-100 text-gray-800",
	cancelled: "bg-red-100 text-red-800",
};

const priorityColors = {
	low: "text-gray-600",
	normal: "text-blue-600",
	high: "text-orange-600",
	urgent: "text-red-600",
};

export default function ServiceDetailsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center gap-4">
				<Link
					href="/manager/services"
					className="flex items-center gap-1 text-gray-600 hover:text-gray-900"
				>
					<ChevronLeft className="h-4 w-4" />
					Back to Services
				</Link>
			</div>

			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">
						{mockServiceOrder.serviceNumber}
					</h1>
					<div className="flex items-center gap-4 mt-2">
						<span
							className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColors[mockServiceOrder.status as keyof typeof statusColors]}`}
						>
							{mockServiceOrder.status.replace("-", " ")}
						</span>
						<span
							className={`text-sm font-medium capitalize ${priorityColors[mockServiceOrder.priority as keyof typeof priorityColors]}`}
						>
							{mockServiceOrder.priority} Priority
						</span>
					</div>
				</div>
				<div className="flex items-center gap-2">
					<button
						type="button"
						className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
					>
						Update Status
					</button>
					<button
						type="button"
						className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
					>
						Edit Service
					</button>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Main Content */}
				<div className="lg:col-span-2 space-y-6">
					{/* Service Overview */}
					<div className="bg-white border border-gray-200 rounded-lg p-6">
						<h3 className="text-lg font-semibold text-gray-900 mb-4">
							Service Overview
						</h3>
						<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
							<div className="flex items-center gap-3">
								<div className="p-2 bg-blue-100 rounded-lg">
									<Calendar className="h-5 w-5 text-blue-600" />
								</div>
								<div>
									<div className="text-sm text-gray-500">Created</div>
									<div className="font-medium">
										{new Date(
											mockServiceOrder.createdDate,
										).toLocaleDateString()}
									</div>
								</div>
							</div>
							<div className="flex items-center gap-3">
								<div className="p-2 bg-green-100 rounded-lg">
									<User className="h-5 w-5 text-green-600" />
								</div>
								<div>
									<div className="text-sm text-gray-500">Assigned To</div>
									<div className="font-medium">
										{mockServiceOrder.assignedTo.name}
									</div>
								</div>
							</div>
							<div className="flex items-center gap-3">
								<div className="p-2 bg-orange-100 rounded-lg">
									<DollarSign className="h-5 w-5 text-orange-600" />
								</div>
								<div>
									<div className="text-sm text-gray-500">Estimated Cost</div>
									<div className="font-medium">
										${mockServiceOrder.estimatedCost}
									</div>
								</div>
							</div>
							<div className="flex items-center gap-3">
								<div className="p-2 bg-purple-100 rounded-lg">
									<Clock className="h-5 w-5 text-purple-600" />
								</div>
								<div>
									<div className="text-sm text-gray-500">Last Updated</div>
									<div className="font-medium">
										{new Date(
											mockServiceOrder.updatedDate,
										).toLocaleDateString()}
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* Device Information */}
					<div className="bg-white border border-gray-200 rounded-lg p-6">
						<h3 className="text-lg font-semibold text-gray-900 mb-4">
							Device Information
						</h3>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<div className="block text-sm font-medium text-gray-700 mb-1">
									Device
								</div>
								<div className="text-sm text-gray-900">
									{mockServiceOrder.device.brand}{" "}
									{mockServiceOrder.device.model}
								</div>
							</div>
							<div>
								<div className="block text-sm font-medium text-gray-700 mb-1">
									Storage
								</div>
								<div className="text-sm text-gray-900">
									{mockServiceOrder.device.storage}
								</div>
							</div>
							<div>
								<div className="block text-sm font-medium text-gray-700 mb-1">
									Serial Number
								</div>
								<div className="text-sm text-gray-900 font-mono">
									{mockServiceOrder.device.serialNumber}
								</div>
							</div>
							<div>
								<div className="block text-sm font-medium text-gray-700 mb-1">
									IMEI
								</div>
								<div className="text-sm text-gray-900 font-mono">
									{mockServiceOrder.device.imei}
								</div>
							</div>
							<div>
								<div className="block text-sm font-medium text-gray-700 mb-1">
									Color
								</div>
								<div className="text-sm text-gray-900">
									{mockServiceOrder.device.color}
								</div>
							</div>
						</div>
					</div>

					{/* Issue Description */}
					<div className="bg-white border border-gray-200 rounded-lg p-6">
						<h3 className="text-lg font-semibold text-gray-900 mb-4">
							Issue Description
						</h3>
						<div className="text-sm text-gray-700 leading-relaxed">
							{mockServiceOrder.issueDescription}
						</div>
					</div>

					{/* Workflow Progress */}
					<div className="bg-white border border-gray-200 rounded-lg p-6">
						<h3 className="text-lg font-semibold text-gray-900 mb-4">
							Workflow Progress
						</h3>
						<div className="space-y-4">
							{mockServiceOrder.workflow.steps.map((step) => (
								<div key={step.name} className="flex items-center gap-4">
									<div
										className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
											step.status === "completed"
												? "bg-green-100 text-green-600"
												: step.status === "in-progress"
													? "bg-blue-100 text-blue-600"
													: "bg-gray-100 text-gray-400"
										}`}
									>
										{step.status === "completed" ? (
											<CheckCircle className="h-5 w-5" />
										) : step.status === "in-progress" ? (
											<Clock className="h-5 w-5" />
										) : (
											<div className="w-2 h-2 rounded-full bg-current" />
										)}
									</div>
									<div className="flex-1">
										<div
											className={`font-medium capitalize ${
												step.status === "completed"
													? "text-green-900"
													: step.status === "in-progress"
														? "text-blue-900"
														: "text-gray-500"
											}`}
										>
											{step.name.replace("-", " ")}
										</div>
										{step.date && (
											<div className="text-sm text-gray-500">
												{new Date(step.date).toLocaleString()}
											</div>
										)}
									</div>
								</div>
							))}
						</div>
					</div>

					{/* Parts Required */}
					{mockServiceOrder.partsRequired.length > 0 && (
						<div className="bg-white border border-gray-200 rounded-lg p-6">
							<h3 className="text-lg font-semibold text-gray-900 mb-4">
								Required Parts
							</h3>
							<div className="overflow-hidden">
								<table className="w-full">
									<thead className="bg-gray-50">
										<tr>
											<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
												Part Name
											</th>
											<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
												SKU
											</th>
											<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
												Cost
											</th>
											<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
												Status
											</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-gray-200">
										{mockServiceOrder.partsRequired.map((part) => (
											<tr key={part.sku}>
												<td className="px-4 py-3 text-sm text-gray-900">
													{part.name}
												</td>
												<td className="px-4 py-3 text-sm text-gray-500 font-mono">
													{part.sku}
												</td>
												<td className="px-4 py-3 text-sm text-gray-900">
													${part.cost}
												</td>
												<td className="px-4 py-3">
													<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
														{part.status.replace("-", " ")}
													</span>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>
					)}
				</div>

				{/* Sidebar */}
				<div className="space-y-6">
					{/* Customer Information */}
					<div className="bg-white border border-gray-200 rounded-lg p-6">
						<h3 className="text-lg font-semibold text-gray-900 mb-4">
							Customer Information
						</h3>
						<div className="space-y-4">
							<div>
								<div className="block text-sm font-medium text-gray-700 mb-1">
									Name
								</div>
								<div className="text-sm text-gray-900">
									{mockServiceOrder.customer.name}
								</div>
							</div>
							<div>
								<div className="block text-sm font-medium text-gray-700 mb-1">
									Email
								</div>
								<div className="text-sm text-gray-900">
									{mockServiceOrder.customer.email}
								</div>
							</div>
							<div>
								<div className="block text-sm font-medium text-gray-700 mb-1">
									Phone
								</div>
								<div className="text-sm text-gray-900">
									{mockServiceOrder.customer.phone}
								</div>
							</div>
						</div>
					</div>

					{/* Service Notes */}
					<div className="bg-white border border-gray-200 rounded-lg p-6">
						<h3 className="text-lg font-semibold text-gray-900 mb-4">
							Service Notes
						</h3>
						<div className="space-y-4">
							{mockServiceOrder.notes.map((note) => (
								<div key={note.id} className="border-l-4 border-blue-200 pl-4">
									<div className="flex items-center justify-between mb-1">
										<div className="font-medium text-sm text-gray-900">
											{note.author}
										</div>
										<div className="text-xs text-gray-500">
											{new Date(note.date).toLocaleString()}
										</div>
									</div>
									<div className="text-sm text-gray-700">{note.content}</div>
								</div>
							))}
						</div>
						<div className="mt-4 pt-4 border-t border-gray-200">
							<button
								type="button"
								className="text-sm text-blue-600 hover:text-blue-800 font-medium"
							>
								Add Note
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
