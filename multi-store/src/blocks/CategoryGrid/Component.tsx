import Image from "next/image";
import type { CategoryGridBlockProps } from "@/payload-types";
export interface CategoryGridBlock extends CategoryGridBlockProps {
	disableInnerContainer?: boolean;
}

const Wrapper = ({
	children,
	disableInnerContainer,
}: {
	children: React.ReactNode;
	disableInnerContainer?: boolean;
}) => (
	<div className={disableInnerContainer ? undefined : "container mx-auto px-4"}>
		{children}
	</div>
);

export function CategoryGridComponent(props: CategoryGridBlock) {
	const {
		title,
		subtitle,
		items = [],
		columns = 3,
		disableInnerContainer,
	} = props;
	if (!items?.length) return null;

	const gridCols =
		(columns ?? 0) >= 4
			? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
			: columns === 2
				? "grid-cols-1 sm:grid-cols-2"
				: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

	return (
		<section className="py-10">
			<Wrapper disableInnerContainer={disableInnerContainer}>
				{(title || subtitle) && (
					<div className="mb-8 text-center">
						{title && (
							<h2 className="text-2xl md:text-3xl font-bold">{title}</h2>
						)}
						{subtitle && <p className="text-foreground-600 mt-2">{subtitle}</p>}
					</div>
				)}
				<div className={`grid gap-6 ${gridCols}`}>
					{items.map((c, i) => (
						<a
							key={`${c.label}-${i}`}
							href={c.url}
							className="group block overflow-hidden rounded-xl border bg-background"
						>
							{c.image && (
								<div className="relative aspect-[16/9] w-full overflow-hidden">
									<Image
										src={c.image}
										alt={c.label}
										fill
										sizes="(min-width: 1024px) 25vw, 50vw"
										className="object-cover transition-transform group-hover:scale-105"
										unoptimized
									/>
								</div>
							)}
							<div className="p-4">
								<div className="flex items-center justify-between">
									<h3 className="font-medium">{c.label}</h3>
									{typeof c.count === "number" ? (
										<span className="text-xs text-muted-foreground">
											{c.count}
										</span>
									) : null}
								</div>
							</div>
						</a>
					))}
				</div>
			</Wrapper>
		</section>
	);
}
