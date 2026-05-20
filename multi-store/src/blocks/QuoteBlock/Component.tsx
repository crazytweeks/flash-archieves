import { Media } from "@/components/Media";
import type { QuoteBlock as QuoteBlockProps } from "@/payload-types";

export interface QuoteProps extends QuoteBlockProps {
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

export function QuoteBlockComponent(props: QuoteProps) {
	const { title, items = [], disableInnerContainer } = props;
	if (!items?.length) return null;

	return (
		<section className="py-10">
			<Wrapper disableInnerContainer={disableInnerContainer}>
				{title && (
					<h2 className="text-2xl md:text-3xl font-bold text-center mb-6">
						{title}
					</h2>
				)}
				<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{items.map((t, i) => (
						<figure
							key={`${t.author}-${i}`}
							className="p-6 border rounded-xl bg-background"
						>
							<blockquote className="text-foreground-700">
								“{t.quote}”
							</blockquote>
							<figcaption className="mt-4 flex items-center gap-3">
								<Media resource={t.avatar} className="rounded-full" />
								<div>
									{t.author && <div className="font-medium">{t.author}</div>}
									{t.role && (
										<div className="text-foreground-500 text-sm">{t.role}</div>
									)}
								</div>
							</figcaption>
						</figure>
					))}
				</div>
			</Wrapper>
		</section>
	);
}
