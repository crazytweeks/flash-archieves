import RichText from "@/components/RichText";
import type { Product, Tenant } from "@/payload-types";
import { formatCurrency } from "@/utils/currencyFormat";
import { extractObject } from "@/utils/extractObject";
import { ShopItemCategories } from "./CategoriesBadge";

const productSaleData = (
	product: Pick<Product["pricing"], "salePrice" | "price">,
) => {
	const { price } = product;
	const salePrice = product.salePrice ?? 0;
	const isOnSaleNow = Boolean(salePrice);

	const isSaleActive = isOnSaleNow && salePrice < price;
	const salePriceValue = isSaleActive ? salePrice : price;
	const discount = isSaleActive
		? Math.round(((salePriceValue - price) / salePriceValue) * 100)
		: 0;
	const saleEndsOnDate = isSaleActive;
	const saleStartsOnDate = isSaleActive;
	const discountPercent = isSaleActive
		? Math.round(((price - salePriceValue) / price) * 100)
		: 0;
	const discountedPrice = isSaleActive ? price - salePriceValue : price;
	const res = {
		regularPrice: price,
		salePrice: salePriceValue,
		discount,
		saleEndsOnDate,
		saleStartsOnDate,
		discountPercent,
		discountedPrice,
	};

	return res;
};

const ProductDetails: React.FC<
	Product & {
		shopComponent?: React.ReactNode;
		shopButtons?: React.ReactNode;
		currencySettings?: Tenant["paymentSettings"]["defaultCurrency"];
	}
> = (shopItem) => {
	const {
		item,
		name,
		shopComponent,
		shopButtons,
		currencySettings,
		useItemFields,
		description,
		longDescription,
	} = shopItem;
	const itemDoc = extractObject(item);
	const { category } = itemDoc ?? {
		category: undefined,
	};
	const saleData = productSaleData(shopItem.pricing);
	const salePrice = saleData.salePrice ?? 0;
	const { regularPrice, discountPercent } = saleData;

	const salePriceFormatted = formatCurrency(salePrice, {
		currency: currencySettings || "INR",
		currencyDecimal: 2,
	});

	const regularPriceFormatted = formatCurrency(regularPrice, {
		currency: currencySettings || "INR",
		currencyDecimal: 2,
	});
	const customTitleFormatted = name || itemDoc?.name || "Product";

	const categoriesData = category
		? [extractObject(category)].filter((category) => category !== null)
		: null;

	const { desc, richDesc } =
		useItemFields === true
			? {
					desc: itemDoc?.description,
					richDesc: itemDoc?.richDescription,
				}
			: {
					desc: description,
					richDesc: longDescription,
				};

	return (
		<div className="flex flex-col h-full">
			<div className="mb-2">
				{category && <ShopItemCategories categories={categoriesData} />}
				<h1 className="mt-2 text-3xl font-bold">{customTitleFormatted}</h1>
			</div>

			<div className="flex items-center mt-1 mb-6">
				<p className="text-2xl font-bold ">
					{/* ₹{salePrice.toFixed(2)} */}
					{salePriceFormatted}
				</p>
				{discountPercent > 0 ? (
					<>
						<p className="ml-2 text-base line-through">
							{/* ${regularPrice.toFixed(2)} */}
							{regularPriceFormatted}
						</p>
						{/* <span className="px-2 py-1 ml-2 text-xs font-medium bg-red-500 rounded-full">
							-{discountPercent}%
						</span> */}
					</>
				) : null}
			</div>

			{desc && <div className="mb-6 prose max-w-none">{desc}</div>}

			{richDesc && <RichText data={richDesc} enableGutter={false} />}

			<div className="mt-auto">
				{shopComponent && <div>{shopComponent}</div>}

				<div className="flex items-center justify-between pt-6 mt-6">
					{shopButtons && shopButtons}
				</div>
			</div>
		</div>
	);
};

export { ProductDetails };
