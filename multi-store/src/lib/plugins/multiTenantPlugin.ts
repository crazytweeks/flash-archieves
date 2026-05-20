// import { isFirstUser } from '@/access/isFirstUser'

import { multiTenantPlugin } from "@payloadcms/plugin-multi-tenant";
import type { FieldAccess } from "payload";
import { isSuperAdmin } from "@/access/isSuperAdmin";
import {
	ItemBrands,
	ItemCategories,
	Items,
	ItemType,
} from "@/collections/Items";
import { LogoIconsCollection } from "@/collections/LogoIcons/config";
import { MediaCollection } from "@/collections/Media/config";
import { Products } from "@/collections/Products";
import Projects from "@/collections/Projects/config";
import { TagsCollection } from "@/collections/Tags/config";
import Tasks from "@/collections/Tasks/config";
import type { Config, Tenant, User } from "@/payload-types";
import { getUserTenantIDs } from "@/utils/getUserTenantIDs";

const updateAccess: FieldAccess<Tenant> = ({ req }) => {
	if (isSuperAdmin(req.user)) {
		return true;
	}
	return getUserTenantIDs(req.user as unknown as User).length > 0;
};

const multiTenantCMSPlugin = () =>
	multiTenantPlugin<Config>({
		collections: {
			pages: {},
			posts: {},
			// "redirect-rules": {},
			"search-index": {},
			forms: {},
			"form-submissions": {},
			// "tenant-footer": {
			// 	isGlobal: true,
			// },
			// "tenant-header": {
			// 	isGlobal: true,
			// },
			// layout_settings: {
			// 	isGlobal: true,
			// },
			[MediaCollection.slug]: {},
			[LogoIconsCollection.slug]: {},
			//	search: {},
			[Products.slug]: {},
			[Items.slug]: {},
			[ItemBrands.slug]: {},
			[ItemCategories.slug]: {},
			[ItemType.slug]: {},
			[TagsCollection.slug]: {},
			[Tasks.slug]: {},
			[Projects.slug]: {},
			shopGlobal: {
				isGlobal: true,
			},

			orders: {},
			// Note: 'llm' global is registered by mcpPlugin, not here
			// menus, redirect-rules, search-index can be added once verified with plugin typing
		},
		tenantField: {
			access: {
				read: () => true,
				create: ({ req }) => isSuperAdmin(req.user),
				update: updateAccess,
			},
		},
		tenantsArrayField: {
			includeDefaultField: false,
		},
		userHasAccessToAllTenants: (user) => isSuperAdmin(user),
		enabled: true,
	});

export { multiTenantCMSPlugin };
