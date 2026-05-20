/**
 * Format a price with currency symbol and proper decimal places
 */
export function formatPrice(
	amount: number,
	currency: string = "INR",
	locale: string = "en-IN",
): string {
	try {
		return new Intl.NumberFormat(locale, {
			style: "currency",
			currency: currency.toUpperCase(),
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		}).format(amount);
	} catch (error) {
		// Fallback for unsupported currencies
		console.warn(`Unsupported currency: ${currency}`, error);
		return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
	}
}

/**
 * Format a number with thousand separators
 */
export function formatNumber(value: number, locale: string = "en-IN"): string {
	return new Intl.NumberFormat(locale).format(value);
}

/**
 * Format a percentage value
 */
export function formatPercentage(
	value: number,
	decimals: number = 1,
	locale: string = "en-IN",
): string {
	return new Intl.NumberFormat(locale, {
		style: "percent",
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	}).format(value / 100);
}

/**
 * Format file size in human readable format
 */
export function formatFileSize(bytes: number): string {
	const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
	if (bytes === 0) return "0 Bytes";

	const i = Math.floor(Math.log(bytes) / Math.log(1024));
	return Math.round((bytes / 1024 ** i) * 100) / 100 + " " + sizes[i];
}

/**
 * Format date in a human readable format
 */
export function formatDate(
	date: Date | string,
	options: Intl.DateTimeFormatOptions = {
		year: "numeric",
		month: "long",
		day: "numeric",
	},
	locale: string = "en-IN",
): string {
	const dateObj = typeof date === "string" ? new Date(date) : date;
	return new Intl.DateTimeFormat(locale, options).format(dateObj);
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(
	date: Date | string,
	locale: string = "en-IN",
): string {
	const dateObj = typeof date === "string" ? new Date(date) : date;
	const now = new Date();
	const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);

	const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

	const intervals = [
		{ unit: "year", seconds: 31536000 },
		{ unit: "month", seconds: 2628000 },
		{ unit: "day", seconds: 86400 },
		{ unit: "hour", seconds: 3600 },
		{ unit: "minute", seconds: 60 },
		{ unit: "second", seconds: 1 },
	] as const;

	for (const interval of intervals) {
		const count = Math.floor(diffInSeconds / interval.seconds);
		if (count !== 0) {
			return rtf.format(-count, interval.unit);
		}
	}

	return rtf.format(0, "second");
}
