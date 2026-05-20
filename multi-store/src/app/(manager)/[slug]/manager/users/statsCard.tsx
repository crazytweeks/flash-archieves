// Mock users data
const mockUsers = [
	{
		id: "1",
		name: "John Smith",
		email: "john.smith@email.com",
		role: "customer",
		phone: "+1 (555) 123-4567",
		status: "active",
		lastLogin: "2024-08-16T14:30:00Z",
		totalOrders: 5,
		totalSpent: 1250,
		joinDate: "2024-01-15T09:00:00Z",
	},
	{
		id: "2",
		name: "Mike Johnson",
		email: "mike.johnson@company.com",
		role: "technician",
		phone: "+1 (555) 234-5678",
		status: "active",
		lastLogin: "2024-08-16T15:45:00Z",
		totalOrders: 42,
		totalSpent: 0,
		joinDate: "2023-08-01T09:00:00Z",
	},
	{
		id: "3",
		name: "Sarah Davis",
		email: "sarah.davis@email.com",
		role: "customer",
		phone: "+1 (555) 345-6789",
		status: "active",
		lastLogin: "2024-08-15T10:15:00Z",
		totalOrders: 2,
		totalSpent: 450,
		joinDate: "2024-06-10T14:20:00Z",
	},
	{
		id: "4",
		name: "Lisa Chen",
		email: "lisa.chen@company.com",
		role: "service-user",
		phone: "+1 (555) 456-7890",
		status: "active",
		lastLogin: "2024-08-16T11:30:00Z",
		totalOrders: 28,
		totalSpent: 0,
		joinDate: "2023-11-12T10:00:00Z",
	},
	{
		id: "5",
		name: "Robert Wilson",
		email: "robert.wilson@email.com",
		role: "customer",
		phone: "+1 (555) 567-8901",
		status: "inactive",
		lastLogin: "2024-07-20T16:45:00Z",
		totalOrders: 1,
		totalSpent: 180,
		joinDate: "2024-07-15T11:30:00Z",
	},
];

const stats = {
	total: mockUsers.length,
	customers: mockUsers.filter((u) => u.role === "customer").length,
	technicians: mockUsers.filter((u) => u.role === "technician").length,
	serviceUsers: mockUsers.filter((u) => u.role === "service-user").length,
	active: mockUsers.filter((u) => u.status === "active").length,
};

const UsersStatsCard = () => {
	return (
		<div>
			<div className="grid grid-cols-1 md:grid-cols-5 gap-4">
				<div className="bg-white border border-gray-200 rounded-lg p-4">
					<div className="text-2xl font-bold text-gray-900">{stats.total}</div>
					<div className="text-sm text-gray-500">Total Users</div>
				</div>
				<div className="bg-white border border-gray-200 rounded-lg p-4">
					<div className="text-2xl font-bold text-blue-600">
						{stats.customers}
					</div>
					<div className="text-sm text-gray-500">Customers</div>
				</div>
				<div className="bg-white border border-gray-200 rounded-lg p-4">
					<div className="text-2xl font-bold text-purple-600">
						{stats.technicians}
					</div>
					<div className="text-sm text-gray-500">Technicians</div>
				</div>
				<div className="bg-white border border-gray-200 rounded-lg p-4">
					<div className="text-2xl font-bold text-green-600">
						{stats.serviceUsers}
					</div>
					<div className="text-sm text-gray-500">Service Users</div>
				</div>
				<div className="bg-white border border-gray-200 rounded-lg p-4">
					<div className="text-2xl font-bold text-green-600">
						{stats.active}
					</div>
					<div className="text-sm text-gray-500">Active</div>
				</div>
			</div>
		</div>
	);
};

export default UsersStatsCard;
