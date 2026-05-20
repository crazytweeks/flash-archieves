"use client";

import { Edit, Eye, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

// Mock data - In real app, this would come from your API
const mockServiceOrders = [
	{
		id: "1",
		serviceNumber: "SRV-20240816-001",
		customer: "John Smith",
		deviceInfo: "iPhone 14 Pro",
		serviceType: "repair",
		status: "in-progress",
		priority: "high",
		assignedTo: "Mike Johnson",
		createdDate: "2024-08-16",
		estimatedCost: 250,
		actualAmount: null,
	},
	{
		id: "2",
		serviceNumber: "SRV-20240816-002",
		customer: "Sarah Davis",
		deviceInfo: "MacBook Air M2",
		serviceType: "diagnosis",
		status: "awaiting-approval",
		priority: "normal",
		assignedTo: "Lisa Chen",
		createdDate: "2024-08-16",
		estimatedCost: 150,
		actualAmount: null,
	},
	{
		id: "3",
		serviceNumber: "SRV-20240815-045",
		customer: "Robert Wilson",
		deviceInfo: "Samsung Galaxy S23",
		serviceType: "repair",
		status: "completed",
		priority: "normal",
		assignedTo: "Mike Johnson",
		createdDate: "2024-08-15",
		estimatedCost: 180,
		actualAmount: 180,
	},
	{
		id: "4",
		serviceNumber: "SRV-20240815-044",
		customer: "Emily Brown",
		deviceInfo: "iPad Pro 11-inch",
		serviceType: "maintenance",
		status: "received",
		priority: "low",
		assignedTo: null,
		createdDate: "2024-08-15",
		estimatedCost: 75,
		actualAmount: null,
	},
];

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

export function ServiceOrdersTable() {
	const [selectedOrders, setSelectedOrders] = useState<string[]>([]);

	const handleSelectOrder = (orderId: string) => {
		setSelectedOrders((prev) =>
			prev.includes(orderId)
				? prev.filter((id) => id !== orderId)
				: [...prev, orderId],
		);
	};

	const handleSelectAll = () => {
		setSelectedOrders(
			selectedOrders.length === mockServiceOrders.length
				? []
				: mockServiceOrders.map((order) => order.id),
		);
	};

	return (
		<div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
			<div className="overflow-x-auto">
				<table className="w-full">
					<thead className="bg-gray-50 border-b border-gray-200">
						<tr>
							<th className="px-4 py-3 text-left">
								<input
									type="checkbox"
									checked={selectedOrders.length === mockServiceOrders.length}
									onChange={handleSelectAll}
									className="rounded border-gray-300"
								/>
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Service #
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Customer
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Device
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Type
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Status
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Priority
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Assigned To
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Amount
							</th>
							<th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
								Created
							</th>
							<th className="px-4 py-3 text-right text-sm font-medium text-gray-900">
								Actions
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-200">
						{mockServiceOrders.map((order) => (
							<tr key={order.id} className="hover:bg-gray-50">
								<td className="px-4 py-4">
									<input
										type="checkbox"
										checked={selectedOrders.includes(order.id)}
										onChange={() => handleSelectOrder(order.id)}
										className="rounded border-gray-300"
									/>
								</td>
								<td className="px-4 py-4">
									<Link
										href={`/manager/services/${order.id}`}
										className="text-sm font-medium text-blue-600 hover:text-blue-800"
									>
										{order.serviceNumber}
									</Link>
								</td>
								<td className="px-4 py-4">
									<div>
										<div className="text-sm font-medium text-gray-900">
											{order.customer}
										</div>
									</div>
								</td>
								<td className="px-4 py-4 text-sm text-gray-900">
									{order.deviceInfo}
								</td>
								<td className="px-4 py-4">
									<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
										{order.serviceType}
									</span>
								</td>
								<td className="px-4 py-4">
									<span
										className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[order.status as keyof typeof statusColors]}`}
									>
										{order.status.replace("-", " ")}
									</span>
								</td>
								<td className="px-4 py-4">
									<span
										className={`text-sm font-medium capitalize ${priorityColors[order.priority as keyof typeof priorityColors]}`}
									>
										{order.priority}
									</span>
								</td>
								<td className="px-4 py-4 text-sm text-gray-900">
									{order.assignedTo || (
										<span className="text-gray-400 italic">Unassigned</span>
									)}
								</td>
								<td className="px-4 py-4 text-sm text-gray-900">
									{order.actualAmount ? (
										<span className="font-medium">${order.actualAmount}</span>
									) : order.estimatedCost ? (
										<span className="text-gray-600">
											~${order.estimatedCost}
										</span>
									) : (
										<span className="text-gray-400">—</span>
									)}
								</td>
								<td className="px-4 py-4 text-sm text-gray-500">
									{new Date(order.createdDate).toLocaleDateString()}
								</td>
								<td className="px-4 py-4 text-right">
									<div className="flex items-center justify-end gap-2">
										<button
											type="button"
											className="p-1 text-gray-400 hover:text-gray-600"
											title="View Details"
										>
											<Eye className="h-4 w-4" />
										</button>
										<button
											type="button"
											className="p-1 text-gray-400 hover:text-gray-600"
											title="Edit"
										>
											<Edit className="h-4 w-4" />
										</button>
										<button
											type="button"
											className="p-1 text-gray-400 hover:text-gray-600"
											title="More Actions"
										>
											<MoreHorizontal className="h-4 w-4" />
										</button>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Pagination */}
			<div className="px-4 py-3 bg-gray-50 border-t border-gray-200 sm:px-6">
				<div className="flex items-center justify-between">
					<div className="flex items-center text-sm text-gray-700">
						<span>
							Showing 1 to {mockServiceOrders.length} of{" "}
							{mockServiceOrders.length} results
						</span>
					</div>
					<div className="flex items-center gap-2">
						<button
							type="button"
							className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
							disabled
						>
							Previous
						</button>
						<button
							type="button"
							className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
							disabled
						>
							Next
						</button>
					</div>
				</div>
			</div>

			{/* Bulk Actions */}
			{selectedOrders.length > 0 && (
				<div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white shadow-lg border border-gray-200 rounded-lg p-4">
					<div className="flex items-center gap-4">
						<span className="text-sm text-gray-700">
							{selectedOrders.length} order
							{selectedOrders.length > 1 ? "s" : ""} selected
						</span>
						<div className="flex items-center gap-2">
							<button
								type="button"
								className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
							>
								Assign Technician
							</button>
							<button
								type="button"
								className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
							>
								Change Status
							</button>
							<button
								type="button"
								className="px-3 py-1 text-sm text-gray-700 border border-gray-300 rounded hover:bg-gray-50"
								onClick={() => setSelectedOrders([])}
							>
								Cancel
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
