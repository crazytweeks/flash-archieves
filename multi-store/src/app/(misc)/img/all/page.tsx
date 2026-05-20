import Image from "next/image";
import { getPayload } from "payload";
import { Media } from "@/components/Media";
import payloadConfig from "@/payload.config";
import { ImageToggle } from "./components/ImageToggle";

const AllMedia = async ({
	searchParams,
}: {
	searchParams: Promise<{ useNext?: string }>;
}) => {
	const useNextImage = (await searchParams).useNext !== "false";

	const payload = await getPayload({
		config: payloadConfig,
	});

	const medias = await payload.find({
		collection: "media",
		limit: 100,
	});

	return (
		<div className="container mx-auto p-6 max-w-7xl">
			{/* Header */}
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
				<div>
					<h1 className="text-3xl font-bold text-gray-900 mb-2">
						Media Gallery
					</h1>
					<p className="text-gray-600">Total {medias.totalDocs} media items</p>
					<div className="mt-1">
						<span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
							{useNextImage ? "Using Next.js Image" : "Using HTML img"}
						</span>
					</div>
				</div>

				{/* Toggle Switch */}
				<ImageToggle />
			</div>

			{/* Media Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
				{medias.docs.map((media) => (
					<div
						key={media.id}
						className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200"
					>
						{/* Image Container */}
						<div className="aspect-square relative bg-gray-100">
							{media.url ? (
								useNextImage ? (
									<Media
										resource={media}
										className="object-cover"
										size="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
									/>
								) : (
									<img
										src={media.url}
										alt={media.alt ?? "Media image"}
										className="w-full h-full object-cover"
									/>
								)
							) : (
								<div className="w-full h-full flex items-center justify-center text-gray-400">
									<svg
										className="w-12 h-12"
										fill="currentColor"
										viewBox="0 0 20 20"
									>
										<path
											fillRule="evenodd"
											d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
											clipRule="evenodd"
										/>
									</svg>
								</div>
							)}
						</div>

						{/* Details */}
						<div className="p-4 space-y-3">
							{/* Title/Alt */}
							<div>
								<h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
									{media.alt || "Untitled"}
								</h3>
								{media.caption && (
									<p className="text-xs text-gray-600 line-clamp-2">
										{media.caption}
									</p>
								)}
							</div>

							{/* File Details */}
							<div className="space-y-2 text-xs text-gray-500">
								{media.filename && (
									<div className="flex justify-between">
										<span className="font-medium">File:</span>
										<span className="truncate ml-2" title={media.filename}>
											{media.filename}
										</span>
									</div>
								)}

								{media.filesize && (
									<div className="flex justify-between">
										<span className="font-medium">Size:</span>
										<span>{(media.filesize / 1024).toFixed(1)} KB</span>
									</div>
								)}

								{media.mimeType && (
									<div className="flex justify-between">
										<span className="font-medium">Type:</span>
										<span>{media.mimeType}</span>
									</div>
								)}

								{media.width && media.height && (
									<div className="flex justify-between">
										<span className="font-medium">Dimensions:</span>
										<span>
											{media.width} × {media.height}
										</span>
									</div>
								)}
							</div>

							{/* Available Sizes */}
							{media.sizes && Object.keys(media.sizes).length > 0 && (
								<div className="pt-2 border-t border-gray-100">
									<div className="text-xs font-medium text-gray-600 mb-2">
										Available Sizes:
									</div>
									<div className="flex flex-wrap gap-1">
										{Object.entries(media.sizes).map(([sizeName, sizeData]) => (
											<span
												key={sizeName}
												className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800"
											>
												{sizeName}
												{sizeData?.width && sizeData?.height && (
													<span className="ml-1 text-blue-600">
														{sizeData.width}×{sizeData.height}
													</span>
												)}
											</span>
										))}
									</div>
								</div>
							)}

							{/* URL */}
							{media.url && (
								<div className="pt-2 border-t border-gray-100 space-y-2">
									<div className="text-xs font-medium text-gray-600">URL:</div>
									<div className="text-xs text-gray-500 break-all font-mono bg-gray-50 p-2 rounded">
										{media.url}
									</div>
									<div>
										<a
											href={media.url}
											target="_blank"
											rel="noopener noreferrer"
											className="text-xs text-blue-600 hover:text-blue-800 underline"
										>
											View Original →
										</a>
									</div>
								</div>
							)}
						</div>
					</div>
				))}
			</div>

			{/* Empty State */}
			{medias.docs.length === 0 && (
				<div className="text-center py-12">
					<svg
						className="mx-auto h-12 w-12 text-gray-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
						/>
					</svg>
					<h3 className="mt-2 text-sm font-medium text-gray-900">
						No media found
					</h3>
					<p className="mt-1 text-sm text-gray-500">
						Upload some images to get started.
					</p>
				</div>
			)}
		</div>
	);
};

export default AllMedia;
