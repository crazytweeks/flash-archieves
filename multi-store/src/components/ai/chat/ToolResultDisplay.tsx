"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";
import {
	Table,
	TableBody,
	TableCell,
	TableColumn,
	TableHeader,
	TableRow,
} from "@heroui/table";
import { motion } from "framer-motion";
import {
	BarChart3,
	Box,
	Calendar,
	CheckCircle2,
	Clock,
	DollarSign,
	Package,
	Search,
	ShoppingCart,
	Tag,
	TrendingUp,
	User,
	XCircle,
} from "lucide-react";
import { cn } from "@/utils/ui";

interface ToolResultDisplayProps {
	toolName: string;
	result: unknown;
	status: "pending" | "success" | "error";
	error?: string;
}

export function ToolResultDisplay({
	toolName,
	result,
	status,
	error,
}: ToolResultDisplayProps) {
	if (status === "error") {
		return <ErrorDisplay error={error || "Unknown error"} />;
	}

	if (status === "pending") {
		return <PendingDisplay toolName={toolName} />;
	}

	// Route to specialized renderer based on tool name
	switch (toolName) {
		case "get_store_stats":
			return <StoreStatsDisplay data={result as StoreStatsResult} />;
		case "search_products":
			return <ProductSearchDisplay data={result as ProductSearchResult} />;
		case "get_product":
			return <ProductDetailDisplay data={result as ProductDetailResult} />;
		case "get_orders":
		case "get_recent_orders":
			return <OrdersDisplay data={result as OrdersResult} />;
		case "get_items":
			return <ItemsDisplay data={result as ItemsResult} />;
		case "get_todos":
			return <TodosDisplay data={result as TodosResult} />;
		default:
			return <GenericResultDisplay data={result} />;
	}
}

// Type definitions for tool results
interface StoreStatsResult {
	timeframe: string;
	totalProducts: number;
	totalOrders: number;
	totalRevenue: number;
	averageOrderValue: number;
	period?: {
		start: string;
		end: string;
	};
}

interface ProductSearchResult {
	products: Array<{
		id: string;
		name: string;
		sku?: string;
		price?: number;
		stock?: number;
		category?: string;
	}>;
	total: number;
	query?: string;
}

interface ProductDetailResult {
	id: string;
	name: string;
	sku?: string;
	price?: number;
	stock?: number;
	category?: string;
	description?: string;
	images?: Array<{ url: string }>;
}

interface OrdersResult {
	orders: Array<{
		id: string;
		orderNumber?: string;
		status: string;
		total: number;
		customer?: string;
		createdAt: string;
	}>;
	total: number;
}

interface ItemsResult {
	items: Array<{
		id: string;
		name: string;
		description?: string;
	}>;
	total: number;
}

interface TodosResult {
	todos: Array<{
		id: string;
		title: string;
		completed: boolean;
	}>;
	total: number;
}

// Specialized renderers
function StoreStatsDisplay({ data }: { data: StoreStatsResult }) {
	const stats = [
		{
			label: "Total Products",
			value: data.totalProducts,
			icon: Package,
			color: "primary" as const,
		},
		{
			label: "Total Orders",
			value: data.totalOrders,
			icon: ShoppingCart,
			color: "secondary" as const,
		},
		{
			label: "Total Revenue",
			value: `₹${(data.totalRevenue / 1000).toFixed(1)}K`,
			icon: DollarSign,
			color: "success" as const,
		},
		{
			label: "Avg Order Value",
			value: `₹${(data.averageOrderValue / 1000).toFixed(1)}K`,
			icon: TrendingUp,
			color: "warning" as const,
		},
	];

	return (
		<div className="space-y-3">
			<div className="flex items-center gap-2">
				<BarChart3 className="w-4 h-4 text-primary" />
				<span className="text-sm font-semibold">Store Statistics</span>
				<Chip size="sm" variant="flat" color="primary">
					{data.timeframe}
				</Chip>
			</div>

			<div className="grid grid-cols-2 gap-3">
				{stats.map((stat, index) => (
					<motion.div
						key={stat.label}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: index * 0.1 }}
					>
						<Card className="bg-gradient-to-br from-default-50 to-default-100 dark:from-default-100/50 dark:to-default-50/20">
							<CardBody className="p-3">
								<div className="flex items-center gap-2 mb-1">
									<div
										className={cn(
											"p-1.5 rounded-lg",
											stat.color === "primary" &&
												"bg-primary-100 dark:bg-primary-900/30",
											stat.color === "secondary" &&
												"bg-secondary-100 dark:bg-secondary-900/30",
											stat.color === "success" &&
												"bg-success-100 dark:bg-success-900/30",
											stat.color === "warning" &&
												"bg-warning-100 dark:bg-warning-900/30",
										)}
									>
										<stat.icon
											className={cn(
												"w-3 h-3",
												stat.color === "primary" && "text-primary",
												stat.color === "secondary" && "text-secondary",
												stat.color === "success" && "text-success",
												stat.color === "warning" && "text-warning",
											)}
										/>
									</div>
									<span className="text-xs text-default-600">{stat.label}</span>
								</div>
								<div className="text-xl font-bold">{stat.value}</div>
							</CardBody>
						</Card>
					</motion.div>
				))}
			</div>

			{data.period && (
				<div className="flex items-center gap-2 text-xs text-default-500">
					<Calendar className="w-3 h-3" />
					<span>
						{new Date(data.period.start).toLocaleDateString()} -{" "}
						{new Date(data.period.end).toLocaleDateString()}
					</span>
				</div>
			)}
		</div>
	);
}

function ProductSearchDisplay({ data }: { data: ProductSearchResult }) {
	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Search className="w-4 h-4 text-secondary" />
					<span className="text-sm font-semibold">Product Search Results</span>
				</div>
				<Chip size="sm" variant="flat" color="secondary">
					{data.total} found
				</Chip>
			</div>

			{data.query && (
				<div className="text-xs text-default-500">
					Query: <span className="font-medium">{data.query}</span>
				</div>
			)}

			{data.products.length === 0 ? (
				<div className="text-sm text-default-500 text-center py-4">
					No products found
				</div>
			) : (
				<Table
					aria-label="Product search results"
					removeWrapper
					className="text-xs"
				>
					<TableHeader>
						<TableColumn>PRODUCT</TableColumn>
						<TableColumn>SKU</TableColumn>
						<TableColumn>PRICE</TableColumn>
						<TableColumn>STOCK</TableColumn>
					</TableHeader>
					<TableBody>
						{data.products.map((product) => (
							<TableRow key={product.id}>
								<TableCell>
									<div className="flex items-center gap-2">
										<Box className="w-3 h-3 text-default-400" />
										<span className="font-medium">{product.name}</span>
									</div>
								</TableCell>
								<TableCell>
									<span className="text-default-500">{product.sku || "-"}</span>
								</TableCell>
								<TableCell>
									{product.price ? `₹${product.price.toLocaleString()}` : "-"}
								</TableCell>
								<TableCell>
									<Chip
										size="sm"
										variant="flat"
										color={
											product.stock === undefined
												? "default"
												: product.stock === 0
													? "danger"
													: product.stock < 10
														? "warning"
														: "success"
										}
									>
										{product.stock ?? "-"}
									</Chip>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			)}
		</div>
	);
}

function ProductDetailDisplay({ data }: { data: ProductDetailResult }) {
	return (
		<Card className="bg-gradient-to-br from-secondary-50 to-secondary-100 dark:from-secondary-900/20 dark:to-secondary-800/20">
			<CardHeader className="pb-2">
				<div className="flex items-center gap-2">
					<Package className="w-4 h-4 text-secondary" />
					<span className="text-sm font-semibold">Product Details</span>
				</div>
			</CardHeader>
			<CardBody className="pt-2 space-y-3">
				<div>
					<div className="text-lg font-bold">{data.name}</div>
					{data.sku && (
						<div className="text-xs text-default-500">SKU: {data.sku}</div>
					)}
				</div>

				<Divider />

				<div className="grid grid-cols-2 gap-3">
					<div>
						<div className="text-xs text-default-600 mb-1">Price</div>
						<div className="text-lg font-semibold text-success">
							{data.price ? `₹${data.price.toLocaleString()}` : "Not set"}
						</div>
					</div>
					<div>
						<div className="text-xs text-default-600 mb-1">Stock</div>
						<Chip
							color={
								data.stock === undefined
									? "default"
									: data.stock === 0
										? "danger"
										: data.stock < 10
											? "warning"
											: "success"
							}
						>
							{data.stock ?? "N/A"}
						</Chip>
					</div>
				</div>

				{data.category && (
					<div className="flex items-center gap-2">
						<Tag className="w-3 h-3 text-default-400" />
						<span className="text-sm">{data.category}</span>
					</div>
				)}

				{data.description && (
					<div>
						<div className="text-xs text-default-600 mb-1">Description</div>
						<div className="text-sm text-default-700">{data.description}</div>
					</div>
				)}
			</CardBody>
		</Card>
	);
}

function OrdersDisplay({ data }: { data: OrdersResult }) {
	const getStatusColor = (status: string) => {
		switch (status.toLowerCase()) {
			case "completed":
			case "delivered":
				return "success";
			case "pending":
			case "processing":
				return "warning";
			case "cancelled":
			case "failed":
				return "danger";
			default:
				return "default";
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status.toLowerCase()) {
			case "completed":
			case "delivered":
				return CheckCircle2;
			case "pending":
			case "processing":
				return Clock;
			case "cancelled":
			case "failed":
				return XCircle;
			default:
				return ShoppingCart;
		}
	};

	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<ShoppingCart className="w-4 h-4 text-primary" />
					<span className="text-sm font-semibold">Orders</span>
				</div>
				<Chip size="sm" variant="flat" color="primary">
					{data.total} orders
				</Chip>
			</div>

			{data.orders.length === 0 ? (
				<div className="text-sm text-default-500 text-center py-4">
					No orders found
				</div>
			) : (
				<div className="space-y-2">
					{data.orders.map((order, index) => {
						const StatusIcon = getStatusIcon(order.status);
						return (
							<motion.div
								key={order.id}
								initial={{ opacity: 0, x: -10 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: index * 0.05 }}
							>
								<Card className="bg-default-50 dark:bg-default-100/30">
									<CardBody className="p-3">
										<div className="flex items-center justify-between mb-2">
											<div className="flex items-center gap-2">
												<StatusIcon className="w-4 h-4 text-default-400" />
												<span className="font-medium text-sm">
													{order.orderNumber ||
														`Order #${order.id.slice(0, 8)}`}
												</span>
											</div>
											<Chip
												size="sm"
												variant="flat"
												color={getStatusColor(order.status)}
												startContent={<StatusIcon className="w-3 h-3" />}
											>
												{order.status}
											</Chip>
										</div>

										<div className="flex items-center justify-between text-xs">
											<div className="flex items-center gap-4 text-default-600">
												{order.customer && (
													<div className="flex items-center gap-1">
														<User className="w-3 h-3" />
														<span>{order.customer}</span>
													</div>
												)}
												<div className="flex items-center gap-1">
													<Calendar className="w-3 h-3" />
													<span>
														{new Date(order.createdAt).toLocaleDateString()}
													</span>
												</div>
											</div>
											<div className="font-semibold text-success">
												₹{order.total.toLocaleString()}
											</div>
										</div>
									</CardBody>
								</Card>
							</motion.div>
						);
					})}
				</div>
			)}
		</div>
	);
}

function ItemsDisplay({ data }: { data: ItemsResult }) {
	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Box className="w-4 h-4 text-warning" />
					<span className="text-sm font-semibold">Items</span>
				</div>
				<Chip size="sm" variant="flat" color="warning">
					{data.total} items
				</Chip>
			</div>

			{data.items.length === 0 ? (
				<div className="text-sm text-default-500 text-center py-4">
					No items found
				</div>
			) : (
				<div className="space-y-1.5">
					{data.items.map((item, index) => (
						<motion.div
							key={item.id}
							initial={{ opacity: 0, x: -10 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ delay: index * 0.05 }}
							className="flex items-start gap-2 p-2 rounded-lg bg-default-50 dark:bg-default-100/30"
						>
							<Box className="w-3 h-3 mt-0.5 text-default-400 shrink-0" />
							<div className="flex-1 min-w-0">
								<div className="font-medium text-sm">{item.name}</div>
								{item.description && (
									<div className="text-xs text-default-500">
										{item.description}
									</div>
								)}
							</div>
						</motion.div>
					))}
				</div>
			)}
		</div>
	);
}

function TodosDisplay({ data }: { data: TodosResult }) {
	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<CheckCircle2 className="w-4 h-4 text-success" />
					<span className="text-sm font-semibold">Todos</span>
				</div>
				<Chip size="sm" variant="flat" color="success">
					{data.total} todos
				</Chip>
			</div>

			{data.todos.length === 0 ? (
				<div className="text-sm text-default-500 text-center py-4">
					No todos found
				</div>
			) : (
				<div className="space-y-1.5">
					{data.todos.map((todo, index) => (
						<motion.div
							key={todo.id}
							initial={{ opacity: 0, x: -10 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ delay: index * 0.05 }}
							className={cn(
								"flex items-center gap-2 p-2 rounded-lg",
								todo.completed
									? "bg-success-50 dark:bg-success-900/20"
									: "bg-default-50 dark:bg-default-100/30",
							)}
						>
							<div
								className={cn(
									"w-4 h-4 rounded-full flex items-center justify-center shrink-0",
									todo.completed
										? "bg-success text-success-foreground"
										: "bg-default-200 dark:bg-default-700",
								)}
							>
								{todo.completed && <CheckCircle2 className="w-3 h-3" />}
							</div>
							<span
								className={cn(
									"text-sm",
									todo.completed && "line-through text-default-500",
								)}
							>
								{todo.title}
							</span>
						</motion.div>
					))}
				</div>
			)}
		</div>
	);
}

function ErrorDisplay({ error }: { error: string }) {
	return (
		<Card className="bg-danger-50 dark:bg-danger-900/20 border-danger">
			<CardBody className="p-3">
				<div className="flex items-start gap-2">
					<XCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
					<div className="flex-1">
						<div className="text-sm font-semibold text-danger mb-1">Error</div>
						<div className="text-xs text-danger-700 dark:text-danger-300">
							{error}
						</div>
					</div>
				</div>
			</CardBody>
		</Card>
	);
}

function PendingDisplay({ toolName }: { toolName: string }) {
	return (
		<Card className="bg-warning-50 dark:bg-warning-900/20">
			<CardBody className="p-3">
				<div className="flex items-center gap-2">
					<Clock className="w-4 h-4 text-warning animate-pulse" />
					<span className="text-sm text-warning-700 dark:text-warning-300">
						Executing {toolName}...
					</span>
				</div>
			</CardBody>
		</Card>
	);
}

function GenericResultDisplay({ data }: { data: unknown }) {
	return (
		<Card className="bg-default-50 dark:bg-default-100/30">
			<CardBody className="p-3">
				<pre className="text-xs overflow-x-auto">
					{typeof data === "string" ? data : JSON.stringify(data, null, 2)}
				</pre>
			</CardBody>
		</Card>
	);
}
