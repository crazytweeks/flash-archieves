"use client";

import { Avatar } from "@heroui/avatar";
import {
	Dropdown,
	DropdownItem,
	DropdownMenu,
	DropdownTrigger,
} from "@heroui/dropdown";
import type { FC } from "react";
import type { User } from "@/payload-types";

type AvatarProps = {
	user?: User;
	avatarSrc?: string;
};

const AvatarDropdown: FC<AvatarProps> = ({ user, avatarSrc }) => {
	if (!user) return null;

	return (
		<div>
			<Dropdown placement="bottom-end">
				<DropdownTrigger>
					<Avatar
						isBordered
						as="button"
						className="transition-transform"
						color="secondary"
						name={user.name ? user.name.toUpperCase() : user.email}
						size="sm"
						src={avatarSrc}
					/>
				</DropdownTrigger>
				<DropdownMenu aria-label="Profile Actions" variant="flat">
					<DropdownItem key="profile" className="h-14 gap-2" href="/account">
						<p className="font-semibold">Signed in as</p>
						<p className="font-semibold">{user.email}</p>
					</DropdownItem>
					<DropdownItem key="settings" href="/account/settings">
						My Settings
					</DropdownItem>
					<DropdownItem key="logout" color="danger" href="/logout">
						Log Out
					</DropdownItem>
				</DropdownMenu>
			</Dropdown>
		</div>
	);
};

export default AvatarDropdown;
