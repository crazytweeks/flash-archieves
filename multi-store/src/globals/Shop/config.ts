import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";
import { BannerBlock } from "@/blocks/Banner/config";
import { CallToActionBlock } from "@/blocks/CallToAction/config";
import { CustomHeroBlock } from "@/blocks/CustomHero/config";
import {
	ProductDetails,
	ProductRichText,
	ProductsGalleryBlock,
	RelatedProducts,
} from "@/blocks/ProductBlocks";
import {
	ShopFilters,
	ShopHero,
	ShopProductGrid,
	ShopSearch,
} from "@/blocks/ShopBlocks";
import { revalidateShop } from "./hooks/revalidateShop";

export const ShopGlobal: CollectionConfig = {
	slug: "shopGlobal",
	labels: {
		singular: "Shop setting",
		plural: "Shop settings",
	},
	dbName: "shopGlobal",
	access: {
		read: anyone,
		update: authenticated,
	},
	admin: {
		group: "Site",
		description: "Configure shop pages and templates",
	},
	versions: {
		drafts: true,
	},
	fields: [
		{
			type: "tabs",
			tabs: [
				{
					label: "Shop Home",
					name: "shopHome",
					fields: [
						{
							name: "isEnabled",
							type: "checkbox",
							defaultValue: true,
							label: "Enable Shop",
							admin: {
								description: "Enable/disable the shop functionality",
							},
						},
						{
							name: "title",
							type: "text",
							required: true,
							defaultValue: "Shop",
							label: "Page Title",
							admin: {
								description: "Main title for the shop page",
							},
						},
						{
							name: "description",
							type: "textarea",
							label: "Page Description",
							admin: {
								description: "Description for SEO and page header",
							},
						},
						{
							name: "hero",
							type: "group",
							label: "Hero Section",
							fields: [
								{
									name: "showHero",
									type: "checkbox",
									defaultValue: true,
									label: "Show Hero Section",
								},
								{
									name: "title",
									type: "text",
									label: "Hero Title",
									admin: {
										condition: (_, siblingData) => siblingData?.showHero,
									},
								},
								{
									name: "subtitle",
									type: "textarea",
									label: "Hero Subtitle",
									admin: {
										condition: (_, siblingData) => siblingData?.showHero,
									},
								},
								{
									name: "backgroundImage",
									type: "upload",
									relationTo: "media",
									label: "Background Image",
									admin: {
										condition: (_, siblingData) => siblingData?.showHero,
									},
								},
							],
						},
						{
							name: "layout",
							type: "blocks",
							label: "Page Layout",
							blocks: [
								CallToActionBlock,
								BannerBlock,
								// Content,
								CustomHeroBlock,
								ShopHero,
								ShopFilters,
								ShopProductGrid,
								ShopSearch,
							],
						},
					],
				},
				{
					label: "Product Pages",
					name: "productPages",
					fields: [
						{
							name: "enableProductPages",
							type: "checkbox",
							defaultValue: true,
							label: "Enable Product Detail Pages",
							admin: {
								description:
									"Enable individual product pages at /shop/[product-slug]",
							},
						},
						{
							name: "productTemplate",
							type: "group",
							label: "Product Page Template",
							admin: {
								condition: (_, siblingData) => siblingData?.enableProductPages,
							},
							fields: [
								{
									name: "showBreadcrumbs",
									type: "checkbox",
									defaultValue: true,
									label: "Show Breadcrumbs",
								},
								{
									name: "layout",
									type: "blocks",
									label: "Product Layout",
									blocks: [
										ProductsGalleryBlock,
										ProductDetails,
										ProductRichText,
										RelatedProducts,
									],
								},
								{
									name: "showRelatedProducts",
									type: "checkbox",
									defaultValue: true,
									label: "Show Related Products",
								},
								{
									name: "relatedProductsCount",
									type: "number",
									defaultValue: 4,
									label: "Related Products Count",
									admin: {
										condition: (_, siblingData) =>
											siblingData?.showRelatedProducts,
									},
								},
								{
									name: "showReviews",
									type: "checkbox",
									defaultValue: false,
									label: "Show Reviews Section",
									admin: {
										description: "Coming soon - review functionality",
									},
								},
							],
						},
					],
				},
				{
					label: "Shop Settings",
					name: "shopSettings",
					fields: [
						{
							name: "itemsPerPage",
							type: "number",
							defaultValue: 12,
							min: 6,
							max: 48,
							label: "Items Per Page",
							admin: {
								description: "Number of products to show per page",
							},
						},
						{
							name: "enableFilters",
							type: "checkbox",
							defaultValue: true,
							label: "Enable Product Filters",
							admin: {
								description: "Show category, brand, and tag filters",
							},
						},
						{
							name: "enableSearch",
							type: "checkbox",
							defaultValue: true,
							label: "Enable Product Search",
						},
						{
							name: "enableSorting",
							type: "checkbox",
							defaultValue: true,
							label: "Enable Product Sorting",
						},
						{
							name: "defaultSortOrder",
							type: "select",
							defaultValue: "name_asc",
							label: "Default Sort Order",
							options: [
								{ label: "Name (A-Z)", value: "name_asc" },
								{ label: "Name (Z-A)", value: "name_desc" },
								{ label: "Price (Low to High)", value: "price_asc" },
								{ label: "Price (High to Low)", value: "price_desc" },
								{ label: "Newest First", value: "created_desc" },
								{ label: "Oldest First", value: "created_asc" },
							],
							admin: {
								condition: (_, siblingData) => siblingData?.enableSorting,
							},
						},
					],
				},
				{
					label: "SEO",
					name: "seo",
					fields: [
						{
							name: "metaTitle",
							type: "text",
							label: "Meta Title",
							admin: {
								description: "SEO title for shop pages",
							},
						},
						{
							name: "metaDescription",
							type: "textarea",
							label: "Meta Description",
							maxLength: 160,
							admin: {
								description: "SEO description for shop pages",
							},
						},
						{
							name: "metaImage",
							type: "upload",
							relationTo: "media",
							label: "Meta Image",
							admin: {
								description: "Image for social media sharing",
							},
						},
					],
				},
			],
		},
	],
	hooks: {
		afterChange: [revalidateShop],
	},
};
