"use client";

import { Alert } from "@heroui/alert";
import { Button } from "@heroui/button";
import { Card } from "@heroui/card";
import { KeyRoundIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ShieldLockIcon from "./ShieldLockIcon";

const NotAuthorized = () => {
	const searchParams = useSearchParams();
	const message = searchParams.get("message");
	return (
		<div className="light min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
			<div className="max-w-md w-full">
				<Card
					shadow="lg"
					className="relative  p-8 md:p-10 overflow-hidden animate-fade-in"
				>
					<div className="absolute inset-0 bg-gradient-to-br from-red-50/50 to-transparent z-0"></div>

					<div className="relative z-10">
						<div className="flex justify-center mb-6">
							<div className="relative">
								<div className="absolute -inset-1 bg-red-100/30 rounded-full blur-xl animate-pulse"></div>
								<ShieldLockIcon className="text-red-500/90 animate-pulse" />
							</div>
						</div>

						<h1 className="text-3xl md:text-4xl font-bold text-center mb-6 text-slate-800">
							Not Authorized
						</h1>

						<div className="space-y-4 mb-8">
							<p className="text-slate-600 text-center">
								You don&apos;t have permission to access this resource.
							</p>

							{message && (
								<Alert variant="bordered" color="warning">
									{message}
								</Alert>
							)}

							<p className="text-slate-500 text-sm text-center">
								If you believe this is a mistake, please contact the
								administrator for assistance.
							</p>
						</div>

						<div className="flex justify-center gap-4">
							<Button
								as={Link}
								href="/"
								className="bg-slate-800 hover:bg-slate-700 text-white transition-all duration-200 shadow-md hover:shadow-lg"
							>
								Return to Home
							</Button>
							<Button
								variant="light"
								color="primary"
								as={Link}
								isIconOnly={true}
								href="/login"
								className="transition-all duration-200 hover:scale-125"
							>
								<KeyRoundIcon className="h-4 w-4" />
							</Button>
						</div>
					</div>
				</Card>
			</div>
		</div>
	);
};

export default NotAuthorized;
