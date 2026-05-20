"use client";

import { Suspense } from "react";
import NotAuthorized from "./_components/NotAuthorized";

export const dynamic = "force-static";

const NotAuthorizedPage = () => {
	return (
		<Suspense
			fallback={
				<div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 animate-fade-in">
					Loading...
				</div>
			}
		>
			<NotAuthorized />
		</Suspense>
	);
};

export default NotAuthorizedPage;
