import { Avatar } from "@heroui/avatar";
import {
	Dropdown,
	DropdownItem,
	DropdownMenu,
	DropdownTrigger,
} from "@heroui/dropdown";
import { NavbarContent } from "@heroui/navbar";
import { headers } from "next/headers";
import { getPayload } from "payload";
import payloadConfig from "@/payload.config";
import type { Media } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";
import { cn } from "@/utils/ui";
import AvatarDropdown from "./AcatarDropdown";

const HeaderAccount = async () => {
	const payload = await getPayload({
		config: payloadConfig,
	});

	const { user } = await payload.auth({
		headers: await headers(),
	});

	if (!user) {
		return null;
	}

	const getAvatarImage = async () => {
		if (!user.image) return undefined;

		if (typeof user.image === "string") {
			const userData = await payload.findByID({
				collection: "users",
				id: user.id,
				select: {
					image: true,
				},
			});

			const image = userData?.image;
			const imageObj = extractObject<Media>(image);
			if (!imageObj) return undefined;

			return imageObj.url;
		}

		const image = extractObject<Media>(user.image);
		if (!image) return undefined;

		return image.url;
	};

	const avatarSrc = (await getAvatarImage()) ?? undefined;

	return (
		<NavbarContent
			as="div"
			className={cn("hidden md:flex", "basis-1/5 sm:basis-full")}
			justify="end"
		>
			{/* <Input
				classNames={{
					base: "max-w-full sm:max-w-[10rem] h-10",
					mainWrapper: "h-full",
					input: "text-small",
					inputWrapper:
						"h-full font-normal text-default-500 bg-default-400/20 dark:bg-default-500/20",
				}}
				placeholder="Type to search..."
				size="sm"
				startContent={<SearchIcon size={18} />}
				type="search"
			/> */}
			{/*  */}

			<AvatarDropdown avatarSrc={avatarSrc} user={user} />
		</NavbarContent>
	);
};

export default HeaderAccount;
