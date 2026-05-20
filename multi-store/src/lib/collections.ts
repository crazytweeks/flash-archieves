// Service Management Collections
import { AccountLedger } from "@/collections/AccountLedger/config";
import { CityCollection } from "@/collections/Address/city";
import { AddressCollection } from "@/collections/Address/config";
import { CountryCollection } from "@/collections/Address/country";
import { StateCollection } from "@/collections/Address/state";
import { PostsCategoriesCollection } from "@/collections/Categories/config";
import { Customers } from "@/collections/Customers/config";
import { GoodsReceipts } from "@/collections/GoodsReceipts/config";
import {
	ItemBrands,
	ItemCategories,
	Items,
	ItemType,
} from "@/collections/Items";
import { Locations } from "@/collections/Locations/config";
import { LogoIconsCollection } from "@/collections/LogoIcons/config";
import { MediaCollection } from "@/collections/Media/config";
import { NotificationQueue } from "@/collections/NotificationQueue/config";
import { NotificationTemplates } from "@/collections/NotificationTemplates/config";
import { PagesCollection } from "@/collections/Pages/config";
import { PDFDocuments } from "@/collections/PDFDocuments/config";
import { PostsCollection } from "@/collections/Posts";
import { Products } from "@/collections/Products";
import { Projects } from "@/collections/Projects/config";
import { PurchaseOrders } from "@/collections/PurchaseOrders/config";
import { PagespeedReports } from "@/collections/pagespeedReports";
import { SearchIndex } from "@/collections/SearchIndex/config";
import { ServiceOrderLines } from "@/collections/ServiceOrderLines/config";
import { ServiceOrders } from "@/collections/ServiceOrders/config";
import { ServiceUsers } from "@/collections/ServiceUsers/config";
import { ServiceWorkflows } from "@/collections/ServiceWorkflows/config";
import { StockLedger } from "@/collections/StockLedger/config";
import { TagsCollection } from "@/collections/Tags/config";
import { Tasks } from "@/collections/Tasks/config";
import { TaxRates } from "@/collections/TaxRates/config";
import { TenantsCollection } from "@/collections/Tenants/config";
import { UnitsOfMeasure } from "@/collections/UnitsOfMeasure/config";
import { UsersCollection } from "@/collections/Users/config";
import { Vendors } from "@/collections/Vendors/config";
import { Warehouses } from "@/collections/Warehouses/config";
import { ShopGlobal } from "@/globals/Shop/config";

const payloadCollections = [
	PagespeedReports,
	TenantsCollection,
	UsersCollection,
	MediaCollection,
	LogoIconsCollection,
	PagesCollection,
	PostsCategoriesCollection,
	PostsCollection,
	// Shop Collections
	TagsCollection,
	// Inventory Foundations
	UnitsOfMeasure,
	Warehouses,
	Locations,
	TaxRates,
	// Purchasing
	Vendors,
	PurchaseOrders,
	GoodsReceipts,

	// Addresses
	AddressCollection,
	CityCollection,
	CountryCollection,
	StateCollection,

	// Items
	Items,
	ItemBrands,
	ItemCategories,
	ItemType,

	Products,
	StockLedger,
	// Service Management
	Customers,
	ServiceUsers,
	ServiceWorkflows,
	ServiceOrders,
	ServiceOrderLines,
	AccountLedger,
	NotificationTemplates,
	NotificationQueue,
	PDFDocuments,
	// RedirectRules,
	SearchIndex,
	// Work management
	Projects,
	Tasks,
	// AI Chat
	// ChatSessions,
	// ChatMessages,

	// Multi Tenant Globals
	ShopGlobal,
].sort((a, b) => {
	if (a.custom?.listOrder && b.custom?.listOrder) {
		return a.custom.listOrder - b.custom.listOrder;
	}
	if (a.custom?.listOrder) {
		return -1; // a comes first
	}
	if (b.custom?.listOrder) {
		return 1; // b comes first
	}
	return 0; // no specific order
});

export { payloadCollections };
