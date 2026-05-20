"use client";

import {
	Button,
	Card,
	CardBody,
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
	Switch,
} from "@heroui/react";
import { RotateCcw, RotateCw } from "lucide-react";
import { useState, useTransition } from "react";
import { Media } from "@/components/Media";
import { rotateImage } from "./actions";
import { showErrorToast, showSuccessToast } from "./toastUtils";
import type { MediaFile } from "./types";

interface ImageRotationModalProps {
	isOpen: boolean;
	onClose: () => void;
	file: MediaFile | null;
	collection: string;
	onRotationComplete: () => void;
}

export default function ImageRotationModal({
	isOpen,
	onClose,
	file,
	collection,
	onRotationComplete,
}: ImageRotationModalProps) {
	const [rotation, setRotation] = useState<90 | 180 | 270>(90);
	const [updateRelatedImages, setUpdateRelatedImages] = useState(true);
	const [isPending, startTransition] = useTransition();

	if (!file || !file.mimeType?.startsWith("image/")) {
		return null;
	}

	const handleRotate = (degrees: 90 | 180 | 270) => {
		startTransition(async () => {
			try {
				const result = await rotateImage(
					file.id,
					collection as "media" | "logo_icons",
					degrees,
				);

				if (result.success) {
					onRotationComplete();
					onClose();
					showSuccessToast(`Image rotated ${degrees}° successfully`);
				} else {
					console.error("Rotation failed:", result.error);
					showErrorToast(result.error || "Failed to rotate image");
				}
			} catch (error) {
				console.error("Error rotating image:", error);
				showErrorToast("An unexpected error occurred while rotating the image");
			}
		});
	};

	const previewRotation = (degrees: number) => {
		const baseWidth = file.width || 300;
		const baseHeight = file.height || 200;

		// For 90° and 270° rotations, dimensions are swapped
		if (degrees === 90 || degrees === 270) {
			return {
				width: baseHeight,
				height: baseWidth,
				transform: `rotate(${degrees}deg)`,
			};
		}

		// For 180° rotation, dimensions stay the same
		return {
			width: baseWidth,
			height: baseHeight,
			transform: `rotate(${degrees}deg)`,
		};
	};

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="2xl" scrollBehavior="inside">
			<ModalContent>
				<ModalHeader className="flex flex-col gap-1">
					<h3 className="text-lg font-semibold">Rotate Image</h3>
					<p className="text-sm text-gray-600">{file.filename}</p>
				</ModalHeader>
				<ModalBody className="space-y-6">
					{/* Current Image Preview */}
					<div className="space-y-3">
						<h4 className="font-medium">Current Image</h4>
						<Card>
							<CardBody className="flex items-center justify-center p-4">
								<div className="max-w-sm">
									<Media
										resource={file}
										imgClassName="w-full h-auto rounded-lg shadow-sm"
									/>
									<div className="text-center text-sm text-gray-500 mt-2">
										{file.width} × {file.height} pixels
									</div>
								</div>
							</CardBody>
						</Card>
					</div>

					{/* Rotation Preview */}
					<div className="space-y-3">
						<h4 className="font-medium">
							Preview After Rotation ({rotation}°)
						</h4>
						<Card>
							<CardBody className="flex items-center justify-center p-4">
								<div className="max-w-sm">
									<div
										className="overflow-hidden rounded-lg shadow-sm"
										style={{
											width: `${Math.min(previewRotation(rotation).width, 300)}px`,
											height: `${Math.min(previewRotation(rotation).height, 200)}px`,
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
										}}
									>
										<div
											className="transition-transform duration-300"
											style={{
												transform: previewRotation(rotation).transform,
												maxWidth:
													rotation === 90 || rotation === 270
														? "200px"
														: "300px",
												maxHeight:
													rotation === 90 || rotation === 270
														? "300px"
														: "200px",
											}}
										>
											<Media resource={file} imgClassName="w-full h-auto" />
										</div>
									</div>
									<div className="text-center text-sm text-gray-500 mt-2">
										{previewRotation(rotation).width} ×{" "}
										{previewRotation(rotation).height} pixels
									</div>
								</div>
							</CardBody>
						</Card>
					</div>

					{/* Rotation Controls */}
					<div className="space-y-4">
						<h4 className="font-medium">Select Rotation</h4>
						<div className="flex gap-3">
							<Button
								variant={rotation === 90 ? "solid" : "bordered"}
								color={rotation === 90 ? "primary" : "default"}
								startContent={<RotateCw className="w-4 h-4" />}
								onPress={() => setRotation(90)}
							>
								90° CW
							</Button>
							<Button
								variant={rotation === 180 ? "solid" : "bordered"}
								color={rotation === 180 ? "primary" : "default"}
								startContent={<RotateCw className="w-4 h-4" />}
								onPress={() => setRotation(180)}
							>
								180°
							</Button>
							<Button
								variant={rotation === 270 ? "solid" : "bordered"}
								color={rotation === 270 ? "primary" : "default"}
								startContent={<RotateCcw className="w-4 h-4" />}
								onPress={() => setRotation(270)}
							>
								270° CCW
							</Button>
						</div>
					</div>

					{/* Options */}
					<div className="space-y-4">
						<h4 className="font-medium">Options</h4>
						<div className="space-y-3">
							<Switch
								isSelected={updateRelatedImages}
								onValueChange={setUpdateRelatedImages}
								size="sm"
							>
								<div className="flex flex-col">
									<span className="text-sm">
										Update related images (thumbnails, variants)
									</span>
									<span className="text-xs text-gray-500">
										Also rotate any generated thumbnails and image variants
									</span>
								</div>
							</Switch>
						</div>
					</div>

					{/* Warning */}
					<div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
						<div className="flex">
							<div className="flex-shrink-0">
								<svg
									className="h-5 w-5 text-amber-400"
									viewBox="0 0 20 20"
									fill="currentColor"
								>
									<path
										fillRule="evenodd"
										d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
										clipRule="evenodd"
									/>
								</svg>
							</div>
							<div className="ml-3">
								<h3 className="text-sm font-medium text-amber-800">
									Important: This action cannot be undone
								</h3>
								<div className="mt-2 text-sm text-amber-700">
									<p>
										The image will be permanently rotated and saved. If you're
										using cloud storage (S3), the file will be downloaded,
										rotated, and re-uploaded. Make sure you have a backup if
										needed.
									</p>
								</div>
							</div>
						</div>
					</div>
				</ModalBody>
				<ModalFooter>
					<Button variant="light" onPress={onClose} isDisabled={isPending}>
						Cancel
					</Button>
					<Button
						color="primary"
						onPress={() => handleRotate(rotation)}
						isLoading={isPending}
						startContent={!isPending && <RotateCw className="w-4 h-4" />}
					>
						{isPending ? "Rotating..." : `Rotate ${rotation}°`}
					</Button>
				</ModalFooter>
			</ModalContent>
		</Modal>
	);
}
