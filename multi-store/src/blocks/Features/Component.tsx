import { cn } from "@/lib/utils";
import type { FeaturesBlockProps } from "@/payload-types";

export interface FeaturesProps extends FeaturesBlockProps {
	className?: string;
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

export function FeaturesBlockComponent(props: FeaturesProps) {
	const {
		title,
		subtitle,
		items = [],
		columns: col,
		className,
		id,
		disableInnerContainer,
	} = props;
	if (!items?.length) return null;

	const columns = col ?? 3;

	const gridCols =
		columns >= 4
			? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
			: columns === 2
				? "grid-cols-1 sm:grid-cols-2"
				: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

	return (
		<section className="py-10" key={`features-block-${id}`}>
			<Wrapper disableInnerContainer={disableInnerContainer}>
				{(title || subtitle) && (
					<div className="mb-8 text-center">
						{title && (
							<h2 className="text-2xl md:text-3xl font-bold">{title}</h2>
						)}
						{subtitle && (
							<p className="text-foreground-600 mt-2 text-wrap">{subtitle}</p>
						)}
					</div>
				)}
				<div className={cn("grid gap-6", gridCols, className)}>
					{items.map((f, i) => (
						<div
							key={`${f.title}-${i}`}
							className="p-6 border rounded-xl bg-background"
						>
							{f.icon && <div className="mb-3 text-2xl">{f.icon}</div>}
							<h3 className="font-semibold text-lg">{f.title}</h3>
							{f.description && (
								<p className="text-foreground-600 mt-2 text-sm">
									{f.description}
								</p>
							)}
						</div>
					))}
				</div>
			</Wrapper>
		</section>
	);
}
