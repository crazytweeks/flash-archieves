import Link from "next/link";

export default function NotFound() {
	return (
		<div className="min-h-[60vh] flex items-center justify-center">
			<div className="text-center">
				<div className="mb-8">
					<h1 className="text-9xl font-bold text-gray-200">404</h1>
				</div>
				<h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
					Page not found
				</h2>
				<p className="text-gray-600 mb-8 max-w-md mx-auto">
					Sorry, we couldn't find the page you're looking for. It might have
					been removed, renamed, or doesn't exist.
				</p>
				<div className="flex flex-col sm:flex-row gap-4 justify-center">
					<Link
						href="/"
						className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
					>
						Go back home
					</Link>
					<Link
						href="/products"
						className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
					>
						Browse products
					</Link>
				</div>
			</div>
		</div>
	);
}
