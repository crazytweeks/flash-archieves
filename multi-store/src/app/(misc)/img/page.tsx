"use client";

import { Input } from "@heroui/input";
import Image from "next/image";
import React from "react";

const RenderImage = ({ imageUrl }: { imageUrl: string }) => {
	if (!imageUrl || imageUrl.trim() === "") {
		return null;
	}

	return (
		<div className="flex flex-col items-center">
			{imageUrl && (
				// biome-ignore lint/performance/noImgElement: This is just a testing
				<img src={imageUrl} alt="Dynamic" height={500} width={500} />
			)}

			<div className="flex flex-col items-center">
				<h3 className="text-lg font-semibold mb-2">Next Image</h3>

				<Image src={imageUrl} alt="Dynamic" width={500} height={500} />
			</div>
		</div>
	);
};

const ImageComponent = () => {
	const [imageUrl, setImageUrl] = React.useState<string>("");

	return (
		<div className="flex flex-col items-center">
			<Input
				type="text"
				value={imageUrl}
				onChange={(e) => setImageUrl(e.target.value)}
				placeholder="Enter image URL"
				className="mb-4"
			/>

			<RenderImage imageUrl={imageUrl} />
		</div>
	);
};

export default ImageComponent;
