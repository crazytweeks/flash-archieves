export interface MaintenanceProps {
	blockType?: "maintenance";
	title?: string;
	message?: string;
	showContact?: boolean;
	contactEmail?: string;
	contactUrl?: string;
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
export function MaintenanceBlockComponent(props: MaintenanceProps) {
	const {
		title,
		message,
		showContact,
		contactEmail,
		contactUrl,
		disableInnerContainer,
	} = props;

	return (
		<section className="flex min-h-[60vh] items-center py-16">
			<Wrapper disableInnerContainer={disableInnerContainer}>
				<div className="mx-auto max-w-2xl text-center">
					{title && (
						<h1 className="text-3xl md:text-4xl font-bold mb-4">{title}</h1>
					)}
					{message && (
						<p className="text-muted-foreground mb-6 whitespace-pre-line">
							{message}
						</p>
					)}
					{showContact && (contactEmail || contactUrl) && (
						<div className="text-sm text-muted-foreground space-y-1">
							{contactEmail && (
								<div>
									Contact us:{" "}
									<a className="underline" href={`mailto:${contactEmail}`}>
										{contactEmail}
									</a>
								</div>
							)}
							{contactUrl && (
								<div>
									Status:{" "}
									<a
										className="underline"
										href={contactUrl}
										target="_blank"
										rel="noreferrer noopener"
									>
										{contactUrl}
									</a>
								</div>
							)}
						</div>
					)}
				</div>
			</Wrapper>
		</section>
	);
}
