"use client";

import {
	BarChart3,
	Bot,
	ClipboardIcon,
	Folder,
	Home,
	Images,
	MessageSquare,
	Package,
	Settings,
	ShoppingBag,
	Ticket,
	Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navigationItems = [
	{
		name: "Dashboard",
		href: "/manager",
		icon: Home,
		description: "Overview and analytics",
	},
	{
		name: "Services",
		href: "/manager/services",
		icon: ClipboardIcon,
		description: "Service orders management",
		submenu: [
			{ name: "All Services", href: "/manager/services" },
			{ name: "Active Orders", href: "/manager/services/active" },
			{ name: "Pending Approval", href: "/manager/services/pending" },
			{ name: "Completed", href: "/manager/services/completed" },
			{ name: "Workflows", href: "/manager/services/workflows" },
		],
	},
	{
		name: "Tickets",
		href: "/manager/tickets",
		icon: Ticket,
		description: "Support tickets",
		badge: "Soon",
	},
	{
		name: "Projects",
		href: "/manager/projects",
		icon: Folder,
		description: "Project management",
		badge: "Soon",
	},
	{
		name: "Inventory",
		href: "/manager/inventory",
		icon: Package,
		description: "Items and stock",
		submenu: [
			{ name: "Items", href: "/manager/inventory/items" },
			{ name: "Stock Levels", href: "/manager/inventory/stock" },
			{ name: "Warehouses", href: "/manager/inventory/warehouses" },
			{ name: "Purchase Orders", href: "/manager/inventory/orders" },
		],
	},
	{
		name: "Media",
		href: "/manager/media",
		icon: Images,
		description: "Media management",
		submenu: [
			{ name: "Media Library", href: "/manager/media" },
			{ name: "Storage Settings", href: "/manager/media/settings" },
			{ name: "Migration Tools", href: "/manager/media/migration" },
		],
	},
	{
		name: "Products",
		href: "/manager/products",
		icon: ShoppingBag,
		description: "Product catalog",
		badge: "Soon",
	},
	{
		name: "Users",
		href: "/manager/users",
		icon: Users,
		description: "Team management",
	},
	{
		name: "Reports",
		href: "/manager/reports",
		icon: BarChart3,
		description: "Analytics and reports",
	},
	{
		name: "AI Assistant",
		href: "/manager/ai-assistant",
		icon: Bot,
		description: "AI chat with tool calling",
		badge: "Legacy",
	},
	{
		name: "AI Chat",
		href: "/manager/ai-chat",
		icon: MessageSquare,
		description: "Modern AI chat with MCP",
		badge: "New",
	},
	{
		name: "Settings",
		href: "/manager/settings",
		icon: Settings,
		description: "System configuration",
		submenu: [
			{ name: "General", href: "/manager/settings" },
			{ name: "Migration Tools", href: "/manager/settings/migration" },
		],
	},
	{
		name: "MCP Demo",
		href: "/manager/mcp",
		icon: MessageSquare,
		description: "Model Context Protocol Chat",
		badge: "Demo",
	},
];

export function ManagerSidebar() {
	const pathname = usePathname();
	const [expandedItems, setExpandedItems] = useState<string[]>(
		navigationItems
			.filter((item) => item.submenu && pathname.startsWith(item.href))
			.map((item) => item.name),
	);

	const toggleExpanded = (itemName: string) => {
		setExpandedItems((prev) =>
			prev.includes(itemName)
				? prev.filter((name) => name !== itemName)
				: [...prev, itemName],
		);
	};

	const isActive = (href: string) => {
		if (href === "/manager") {
			return pathname === href;
		}
		return pathname.startsWith(href);
	};

	return (
		<div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
			<div className="p-6">
				<h2 className="text-lg font-semibold text-gray-900">Manager</h2>
				<p className="text-sm text-gray-600 mt-1">
					Service & System Management
				</p>
			</div>

			<nav className="mt-6 px-3">
				{navigationItems.map((item) => {
					const isItemActive = isActive(item.href);
					const isExpanded = expandedItems.includes(item.name);
					const hasSubmenu = item.submenu && item.submenu.length > 0;

					return (
						<div key={item.name} className="mb-1">
							<div className="flex items-center">
								<Link
									href={item.href}
									className={cn(
										"flex-1 flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
										isItemActive
											? "bg-blue-50 text-blue-700"
											: "text-gray-700 hover:text-gray-900 hover:bg-gray-50",
									)}
								>
									<item.icon className="h-5 w-5 mr-3" />
									<span className="flex-1">{item.name}</span>
									{item.badge && (
										<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
											{item.badge}
										</span>
									)}
								</Link>

								{hasSubmenu && (
									<button
										type="button"
										onClick={() => toggleExpanded(item.name)}
										className="p-2 text-gray-400 hover:text-gray-600"
									>
										<svg
											className={cn(
												"h-4 w-4 transition-transform",
												isExpanded && "rotate-90",
											)}
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M9 5l7 7-7 7"
											/>
										</svg>
									</button>
								)}
							</div>

							{hasSubmenu && isExpanded && (
								<div className="mt-1 ml-8 space-y-1">
									{item.submenu?.map((subItem) => (
										<Link
											key={subItem.href}
											href={subItem.href}
											className={cn(
												"block px-3 py-2 text-sm rounded-md transition-colors",
												pathname === subItem.href
													? "bg-blue-50 text-blue-700 font-medium"
													: "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
											)}
										>
											{subItem.name}
										</Link>
									))}
								</div>
							)}
						</div>
					);
				})}
			</nav>
		</div>
	);
}
