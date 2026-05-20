import type { FC } from "react";
import { CMSLink } from "@/components/Link";
import RichText from "@/components/RichText";
import type { CTAProps } from "@/payload-types";

export const CallToActionBlock: FC<
	CTAProps & {
		disableInnerContainer?: boolean;
	}
> = ({ links, richText, id }) => {
	return (
		<div className="container" key={`cta-${id}`}>
			<div className="bg-card rounded p-4 flex flex-col gap-8 md:flex-row md:justify-between md:items-center">
				<div className="max-w-[48rem] flex items-center">
					{richText && (
						<RichText className="mb-0" data={richText} enableGutter={false} />
					)}
				</div>
				<div className="flex flex-col gap-8">
					{(links || []).map(({ link }, i) => {
						return (
							<CMSLink
								key={`cta-link-${link.label}-${i}`}
								size="lg"
								{...link}
							/>
						);
					})}
				</div>
			</div>
		</div>
	);
};
