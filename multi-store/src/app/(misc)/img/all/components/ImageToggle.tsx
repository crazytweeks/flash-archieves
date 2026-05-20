"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

const ToggleSwitch = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const useNextImage = searchParams.get("useNext") !== "false";

	const handleToggle = (checked: boolean) => {
		const params = new URLSearchParams(searchParams);
		if (checked) {
			params.delete("useNext");
		} else {
			params.set("useNext", "false");
		}
		router.push(`?${params.toString()}`, { scroll: false });
	};

	return (
		<div className="flex items-center space-x-3 mt-4 sm:mt-0">
			<span className="text-sm font-medium text-gray-700">HTML img</span>
			<label className="relative inline-flex items-center cursor-pointer">
				<input
					type="checkbox"
					className="sr-only"
					checked={useNextImage}
					onChange={(e) => handleToggle(e.target.checked)}
				/>
				<div className="w-11 h-6 bg-gray-200 focus-within:ring-4 focus-within:ring-blue-300 rounded-full relative transition-colors duration-200 ease-in-out">
					<div
						className={`absolute top-[2px] left-[2px] bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform duration-200 ease-in-out ${
							useNextImage ? "translate-x-full bg-white" : "translate-x-0"
						}`}
					/>
					<div
						className={`absolute inset-0 rounded-full transition-colors duration-200 ease-in-out ${
							useNextImage ? "bg-blue-600" : "bg-gray-200"
						}`}
					/>
				</div>
			</label>
			<span className="text-sm font-medium text-gray-700">Next.js Image</span>
		</div>
	);
};

export const ImageToggle = () => {
	return (
		<Suspense
			fallback={<div className="h-6 w-32 bg-gray-200 animate-pulse rounded" />}
		>
			<ToggleSwitch />
		</Suspense>
	);
};
