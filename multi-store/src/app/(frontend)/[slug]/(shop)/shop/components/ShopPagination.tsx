"use client";

import { Pagination } from "@heroui/pagination";
import { useRouter, useSearchParams } from "next/navigation";

interface ShopPaginationProps {
	currentPage: number;
	totalPages: number;
}

export function ShopPagination({
	currentPage,
	totalPages,
}: ShopPaginationProps) {
	const router = useRouter();
	const searchParams = useSearchParams();

	const handlePageChange = (page: number) => {
		const params = new URLSearchParams(searchParams.toString());

		if (page > 1) {
			params.set("page", page.toString());
		} else {
			params.delete("page");
		}

		router.push(`?${params.toString()}`);
	};

	if (totalPages <= 1) {
		return null;
	}

	return (
		<div className="flex justify-center mt-8">
			<Pagination
				total={totalPages}
				page={currentPage}
				onChange={handlePageChange}
				showControls
				showShadow
				color="primary"
			/>
		</div>
	);
}
