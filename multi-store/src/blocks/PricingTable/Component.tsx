export interface PricingTableProps {
	blockType?: "pricing-table";
	title?: string;
	subtitle?: string;
	plans?: {
		name: string;
		price: string;
		period?: string;
		description?: string;
		highlight?: boolean;
		ctaLabel?: string;
		ctaUrl?: string;
		features?: { text?: string }[];
	}[];
	columns?: number;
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

export function PricingTableComponent(props: PricingTableProps) {
	const {
		title,
		subtitle,
		plans = [],
		columns = 3,
		disableInnerContainer,
	} = props;
	if (!plans.length) return null;

	const gridCols =
		columns >= 4
			? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
			: columns === 2
				? "grid-cols-1 sm:grid-cols-2"
				: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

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
					{plans.map((p, i) => {
						const isHighlight = !!p.highlight;
						return (
							<div
								key={`${p.name}-${i}`}
								className={`rounded-xl border bg-background p-6 ${isHighlight ? "ring-2 ring-primary" : ""}`}
							>
								<div className="mb-4 flex items-baseline gap-2">
									<h3 className="text-lg font-semibold">{p.name}</h3>
									{isHighlight && (
										<span className="rounded bg-primary/10 px-2 py-0.5 text-xs text-primary">
											Popular
										</span>
									)}
								</div>
								<div className="mb-2 text-3xl font-bold">
									{p.price}
									{p.period && (
										<span className="text-base font-normal text-muted-foreground">
											{p.period}
										</span>
									)}
								</div>
								{p.description && (
									<p className="mb-4 text-sm text-muted-foreground">
										{p.description}
									</p>
								)}
								{p.features?.length ? (
									<ul className="mb-6 space-y-1 text-sm">
										{p.features.map((f, fi) => (
											<li
												key={`${p.name}-f-${fi}`}
												className="flex items-center gap-2"
											>
												<span>•</span>
												<span>{f.text}</span>
											</li>
										))}
									</ul>
								) : null}
								<a
									href={p.ctaUrl ?? "/"}
									className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
								>
									{p.ctaLabel ?? "Get started"}
								</a>
							</div>
						);
					})}
				</div>
			</Wrapper>
		</section>
	);
}
