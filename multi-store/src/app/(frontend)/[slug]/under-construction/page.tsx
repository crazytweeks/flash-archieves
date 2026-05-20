import { Card, CardBody } from "@heroui/card";
import { Wrench } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Under Construction - Coming Soon",
	description: "We're working hard to bring you something amazing. Stay tuned!",
	robots: "noindex, nofollow",
};

export default function UnderConstructionPage() {
	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
			<Card className="w-full max-w-lg shadow-2xl">
				<CardBody className="text-center p-8 md:p-12">
					{/* Icon */}
					<div className="flex justify-center mb-8">
						<Wrench className="w-16 h-16 text-blue-600" />
					</div>

					{/* Main Heading */}
					<h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
						Under Construction
					</h1>

					{/* Subtitle */}
					<p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
						We're working hard to bring you something amazing. Please check back
						soon!
					</p>

					{/* Footer Text */}
					<p className="text-sm text-gray-500 dark:text-gray-400">
						Expected launch: Coming Soon
					</p>
				</CardBody>
			</Card>
		</div>
	);
}
