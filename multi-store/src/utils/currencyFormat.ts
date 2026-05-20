import type { Tenant } from "@/payload-types";

type Options = {
	currency?: string | null;
	currencyDecimal?: number | null;
	locales?: string;
	overrides?: Intl.NumberFormatOptions;
};

const locales = "en-IN"; // Default locale for Indian currency

const formatCurrency = (
	value: number,
	options: Options = {
		currency: "INR",
		currencyDecimal: 2,
		locales: locales,
		overrides: {},
	},
) => {
	const { currency, currencyDecimal, locales, overrides } = {
		currency: options.currency ?? "INR",
		currencyDecimal: options.currencyDecimal ?? 2,
		locales: options.locales ?? "en-IN",
		overrides: options.overrides ?? {},
	};

	const formatter = new Intl.NumberFormat(locales, {
		style: "currency",
		currency,
		minimumFractionDigits: currencyDecimal,
		maximumFractionDigits: currencyDecimal,
		...overrides,
	});
	return formatter.format(value);
};

const getCurrencySymbol = (
	currency?: NonNullable<Tenant["paymentSettings"]>["defaultCurrency"],
) => {
	const format = new Intl.NumberFormat(locales, {
		style: "currency",
		currency: currency || "INR",
	}).formatToParts();

	const symbolPart = format.find((part) => part.type === "currency");
	return symbolPart ? symbolPart.value : "₹"; // Default to Indian Rupee symbol if not found
};

export { formatCurrency, getCurrencySymbol };
