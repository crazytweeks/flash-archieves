import {
	AnnoyedIcon,
	AttachFileIcon,
	BlocksIcon,
	BookTextIcon,
	BoxesIcon,
	CircleHelpIcon,
	// RouteIcon,
	ClapIcon,
	FilePenLineIcon,
	FlameIcon,
	GalleryHorizontalEndIcon,
	GalleryThumbnailsIcon,
	GalleryVerticalEndIcon,
	GripIcon,
	HandCoinsIcon,
	IdCardIcon,
	KeyIcon,
	LaptopMinimalCheckIcon,
	LayersIcon,
	// MailCheckIcon,
	MapPinHouseIcon,
	MessageSquareDashedIcon,
	ScanTextIcon,
	SearchIcon,
	SparklesIcon,
	SquarePenIcon,
	SquareStackIcon,
	TrendingUpDownIcon,
	UserCheckIcon,
	UserIcon,
	UserRoundCheckIcon,
	UserRoundPlusIcon,
	UsersIcon,
	WorkflowIcon,
} from "@repo/custom-ui/icons/index";
import { type LucideProps, ShoppingCartIcon } from "lucide-react";
import type { CollectionSlug, GlobalSlug } from "payload";
import type { ExoticComponent } from "react";

export const navIconMap: Partial<
	| Record<CollectionSlug | GlobalSlug, ExoticComponent<LucideProps>>
	| Record<CollectionSlug | GlobalSlug, unknown>
> = {
	redirects: TrendingUpDownIcon,
	forms: MessageSquareDashedIcon,
	"form-submissions": SquarePenIcon,
	media: ClapIcon,
	// "email-templates": MailCheckIcon,
	tenants: MapPinHouseIcon,
	users: UsersIcon,
	userAccounts: UserRoundCheckIcon,
	userSessions: UserIcon,
	verifications: UserCheckIcon,
	"admin-invitations": UserRoundPlusIcon,
	pages: GalleryHorizontalEndIcon,
	passkeys: KeyIcon,
	posts: GalleryVerticalEndIcon,
	"posts-categories": GalleryThumbnailsIcon,

	items: LaptopMinimalCheckIcon,
	vendors: IdCardIcon,
	products: BoxesIcon,
	logo_icons: AttachFileIcon,
	"stock-ledger": BookTextIcon,
	"tax-rates": HandCoinsIcon,
	"purchase-orders": WorkflowIcon,
	shopGlobal: SquareStackIcon,

	"goods-receipts": FilePenLineIcon,
	tags: FlameIcon,
	"item-categories": FlameIcon,
	"item-brands": FlameIcon,

	projects: BlocksIcon,
	tasks: LayersIcon,

	warehouses: GripIcon,
	locations: GripIcon,
	"units-of-measure": CircleHelpIcon,
	tasksPage: ScanTextIcon,
	"search-index": SearchIcon,
	// "redirect-rules": RouteIcon,
	// "plugin-ai-instructions": SparklesIcon,

	"shopping-cart": ShoppingCartIcon,
};
export const getNavIcon = (slug: string) => {
	const icon = Object.hasOwn(navIconMap, slug)
		? navIconMap[slug as CollectionSlug | GlobalSlug]
		: undefined;

	return (icon ?? AnnoyedIcon) as ExoticComponent<LucideProps>;
};
