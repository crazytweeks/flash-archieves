import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { FC, PropsWithChildren } from "react";

const isVercel = process.env.VERCEL === "1" || process.env.VERCEL === "true";

const TopLayout: FC<PropsWithChildren> = ({ children }) => {
	return (
		<>
			{children}

			{isVercel ? (
				<>
					<Analytics />
					<SpeedInsights />
				</>
			) : null}
		</>
	);
};

export default TopLayout;
