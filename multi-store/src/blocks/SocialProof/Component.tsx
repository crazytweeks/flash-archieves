import Image from "next/image";
export interface SocialProofProps {
	blockType?: "social-proof";
	title?: string;
	logos?: { alt?: string; src?: string; url?: string }[];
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
export function SocialProofComponent(props: SocialProofProps) {
	const { title, logos = [], disableInnerContainer } = props;
	if (!logos.length) return null;

	return (
		<section className="py-10">
			<Wrapper disableInnerContainer={disableInnerContainer}>
				<div className="text-center">
					{title && (
						<h2 className="mb-6 text-sm font-medium uppercase tracking-wider text-muted-foreground">
							{title}
						</h2>
					)}
					<div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
						{logos.map((l) => {
							const image = (
								<Image
									src={l.src ?? ""}
									alt={l.alt ?? ""}
									width={160}
									height={40}
									className="mx-auto h-10 w-auto opacity-80"
									unoptimized
								/>
							);
							return (
								<div
									key={`logo-${l.src ?? l.alt ?? Math.random().toString(36)}`}
									className="flex items-center justify-center"
								>
									{l.url ? (
										<a href={l.url} target="_blank" rel="noreferrer noopener">
											{image}
										</a>
									) : (
										image
									)}
								</div>
							);
						})}
					</div>
				</div>
			</Wrapper>
		</section>
	);
}
