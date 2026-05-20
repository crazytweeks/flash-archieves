import { Alert } from "@heroui/alert";
import type { AlertBlock as AlertBlockProps } from "src/payload-types";

import RichText from "@/components/RichText";

type Props = {
	className?: string;
} & AlertBlockProps;

export const AlertBlockComponent: React.FC<Props> = ({
	className,
	color,
	variant,
	description,
	title,
	id,
	blockName,
}) => (
	<Alert
		id={id ?? undefined}
		aria-label={blockName ?? undefined}
		title={title}
		description={
			description ? (
				<RichText className="mb-0" data={description} enableGutter={false} />
			) : undefined
		}
		className={className}
		color={color ?? undefined}
		variant={variant ?? undefined}
	/>
);
