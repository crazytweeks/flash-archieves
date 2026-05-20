export function ProductNotFound() {
	return (
		<div className="max-w-2xl mx-auto px-4 py-8">
			<h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
			<p className="text-gray-600">
				The product you are looking for does not exist or is not available.
			</p>
			<a
				href={`/shop`}
				className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
			>
				Back to Shop
			</a>
		</div>
	);
}
