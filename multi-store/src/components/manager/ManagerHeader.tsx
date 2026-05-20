"use client";

import { Badge } from "@heroui/badge";
import { Button } from "@heroui/button";
import {
	Dropdown,
	DropdownItem,
	DropdownMenu,
	DropdownTrigger,
} from "@heroui/dropdown";
import { Input } from "@heroui/input";
import { Bell, LogOut, Search, Settings, User } from "lucide-react";
import Link from "next/link";

export function ManagerHeader() {
	return (
		<header className="bg-background border-b border-divider px-4 py-3">
			<div className="flex items-center justify-between max-w-7xl mx-auto">
				<div className="flex items-center gap-4">
					<Link href="/manager" className="flex items-center gap-2">
						<div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
							<span className="text-primary-foreground font-bold text-sm">
								M
							</span>
						</div>
						<div className="hidden sm:block">
							<h1 className="font-semibold text-foreground">Manager</h1>
							<p className="text-xs text-default-500">Service Management</p>
						</div>
					</Link>
				</div>

				<div className="flex items-center gap-4">
					{/* Search */}
					<div className="hidden md:block">
						<Input
							placeholder="Search services, customers..."
							startContent={<Search className="h-4 w-4 text-default-400" />}
							classNames={{
								inputWrapper: "bg-default-100",
								input: "w-64",
							}}
						/>
					</div>

					{/* Quick Actions */}
					<div className="flex items-center gap-2">
						<Badge content="3" color="danger" size="sm">
							<Button
								isIconOnly
								variant="light"
								size="sm"
								aria-label="Notifications"
							>
								<Bell className="h-5 w-5" />
							</Button>
						</Badge>

						<div className="border-l border-divider h-6 mx-2" />

						<Dropdown placement="bottom-end">
							<DropdownTrigger>
								<Button
									variant="light"
									size="sm"
									startContent={<User className="h-5 w-5" />}
									className="gap-2"
								>
									<span className="hidden sm:inline text-sm font-medium">
										Admin
									</span>
								</Button>
							</DropdownTrigger>
							<DropdownMenu>
								<DropdownItem
									key="profile"
									startContent={<User className="h-4 w-4" />}
								>
									Profile
								</DropdownItem>
								<DropdownItem
									key="settings"
									startContent={<Settings className="h-4 w-4" />}
								>
									Settings
								</DropdownItem>
								<DropdownItem
									key="logout"
									startContent={<LogOut className="h-4 w-4" />}
									color="danger"
								>
									Sign Out
								</DropdownItem>
							</DropdownMenu>
						</Dropdown>
					</div>
				</div>
			</div>
		</header>
	);
}
