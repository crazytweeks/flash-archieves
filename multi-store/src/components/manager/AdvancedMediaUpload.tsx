"use client";

import {
	Button,
	Card,
	CardBody,
	CardHeader,
	Chip,
	Input,
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
	Progress,
	Switch,
	useDisclosure,
} from "@heroui/react";
import {
	Check,
	FileImage,
	FileText,
	FileVideo,
	Image as ImageIcon,
	Trash2,
	Upload,
	X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useId, useState } from "react";

interface UploadFile {
	id: string;
	file: File;
	name: string;
	size: number;
	type: string;
	preview?: string;
	progress: number;
	status: "pending" | "uploading" | "completed" | "error";
	error?: string;
	metadata?: {
		alt?: string;
		description?: string;
		tags?: string[];
	};
}

interface UploadSettings {
	autoResize: boolean;
	maxWidth: number;
	maxHeight: number;
	quality: number;
	generateThumbnails: boolean;
	extractMetadata: boolean;
}

const DEFAULT_SETTINGS: UploadSettings = {
	autoResize: true,
	maxWidth: 1920,
	maxHeight: 1080,
	quality: 80,
	generateThumbnails: true,
	extractMetadata: true,
};

export default function AdvancedMediaUpload() {
	const fileInputId = useId();
	const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
	const [settings, setSettings] = useState<UploadSettings>(DEFAULT_SETTINGS);
	const [isDragOver, setIsDragOver] = useState(false);
	const [isUploading, setIsUploading] = useState(false);
	const [selectedFile, setSelectedFile] = useState<UploadFile | null>(null);

	const {
		isOpen: isSettingsOpen,
		onOpen: onSettingsOpen,
		onClose: onSettingsClose,
	} = useDisclosure();

	const {
		isOpen: isMetadataOpen,
		onOpen: onMetadataOpen,
		onClose: onMetadataClose,
	} = useDisclosure();

	const formatFileSize = (bytes: number): string => {
		const sizes = ["Bytes", "KB", "MB", "GB"];
		if (bytes === 0) return "0 Byte";
		const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)).toString());
		return Math.round((bytes / 1024 ** i) * 100) / 100 + " " + sizes[i];
	};

	const getFileIcon = (type: string) => {
		if (type.startsWith("image/"))
			return <FileImage className="w-8 h-8 text-green-500" />;
		if (type.startsWith("video/"))
			return <FileVideo className="w-8 h-8 text-blue-500" />;
		return <FileText className="w-8 h-8 text-gray-500" />;
	};

	const generatePreview = useCallback((file: File): Promise<string> => {
		return new Promise((resolve) => {
			if (file.type.startsWith("image/")) {
				const reader = new FileReader();
				reader.onload = (e) => resolve(e.target?.result as string);
				reader.readAsDataURL(file);
			} else {
				resolve("");
			}
		});
	}, []);

	const processFiles = useCallback(
		async (files: FileList) => {
			const newFiles: UploadFile[] = [];

			for (let i = 0; i < files.length; i++) {
				const file = files[i];
				const preview = await generatePreview(file);

				const uploadFile: UploadFile = {
					id: `${Date.now()}-${i}`,
					file,
					name: file.name,
					size: file.size,
					type: file.type,
					preview,
					progress: 0,
					status: "pending",
					metadata: {
						alt: "",
						description: "",
						tags: [],
					},
				};

				newFiles.push(uploadFile);
			}

			setUploadFiles((prev) => [...prev, ...newFiles]);
		},
		[generatePreview],
	);

	const handleDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			setIsDragOver(false);

			const files = e.dataTransfer.files;
			if (files.length > 0) {
				processFiles(files);
			}
		},
		[processFiles],
	);

	const handleDragOver = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragOver(true);
	}, []);

	const handleDragLeave = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragOver(false);
	}, []);

	const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		if (files) {
			processFiles(files);
		}
		e.target.value = "";
	};

	const removeFile = (id: string) => {
		setUploadFiles((prev) => prev.filter((file) => file.id !== id));
	};

	const updateFileMetadata = (id: string, metadata: UploadFile["metadata"]) => {
		setUploadFiles((prev) =>
			prev.map((file) =>
				file.id === id
					? { ...file, metadata: { ...file.metadata, ...metadata } }
					: file,
			),
		);
	};

	const uploadSingleFile = async (uploadFile: UploadFile): Promise<void> => {
		return new Promise((resolve, reject) => {
			// Update status to uploading
			setUploadFiles((prev) =>
				prev.map((file) =>
					file.id === uploadFile.id ? { ...file, status: "uploading" } : file,
				),
			);

			// Simulate upload progress
			let progress = 0;
			const interval = setInterval(() => {
				progress += Math.random() * 15;
				if (progress > 100) {
					progress = 100;
					clearInterval(interval);

					// Simulate success/failure
					const success = Math.random() > 0.1; // 90% success rate

					setUploadFiles((prev) =>
						prev.map((file) =>
							file.id === uploadFile.id
								? {
										...file,
										progress: 100,
										status: success ? "completed" : "error",
										error: success ? undefined : "Upload failed: Network error",
									}
								: file,
						),
					);

					if (success) {
						resolve();
					} else {
						reject(new Error("Upload failed"));
					}
				} else {
					setUploadFiles((prev) =>
						prev.map((file) =>
							file.id === uploadFile.id ? { ...file, progress } : file,
						),
					);
				}
			}, 200);
		});
	};

	const startUploads = async () => {
		setIsUploading(true);

		const pendingFiles = uploadFiles.filter(
			(file) => file.status === "pending",
		);

		// Upload files in batches of 3
		const batchSize = 3;
		for (let i = 0; i < pendingFiles.length; i += batchSize) {
			const batch = pendingFiles.slice(i, i + batchSize);
			await Promise.allSettled(batch.map(uploadSingleFile));
		}

		setIsUploading(false);
	};

	const clearCompleted = () => {
		setUploadFiles((prev) =>
			prev.filter((file) => file.status !== "completed"),
		);
	};

	const retryFailed = () => {
		setUploadFiles((prev) =>
			prev.map((file) =>
				file.status === "error"
					? { ...file, status: "pending", progress: 0, error: undefined }
					: file,
			),
		);
	};

	const editMetadata = (uploadFile: UploadFile) => {
		setSelectedFile(uploadFile);
		onMetadataOpen();
	};

	const saveMetadata = () => {
		if (selectedFile) {
			updateFileMetadata(selectedFile.id, selectedFile.metadata);
			onMetadataClose();
		}
	};

	const completedCount = uploadFiles.filter(
		(f) => f.status === "completed",
	).length;
	const failedCount = uploadFiles.filter((f) => f.status === "error").length;
	const totalCount = uploadFiles.length;

	return (
		<div className="space-y-6">
			{/* Upload Area */}
			<Card
				className={`border-2 border-dashed transition-colors ${
					isDragOver ? "border-blue-500 bg-blue-50" : "border-gray-300"
				}`}
			>
				<CardBody
					onDrop={handleDrop}
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					className="p-8 text-center cursor-pointer"
				>
					<Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
					<h3 className="text-lg font-medium mb-2">Drag and drop files here</h3>
					<p className="text-gray-500 mb-4">
						or click to browse and select files
					</p>
					<div className="flex gap-3 justify-center">
						<Button
							color="primary"
							variant="bordered"
							onPress={() => document.getElementById(fileInputId)?.click()}
						>
							Select Files
						</Button>
						<Button
							variant="bordered"
							startContent={<ImageIcon className="w-4 h-4" />}
							onPress={onSettingsOpen}
						>
							Settings
						</Button>
					</div>
					<input
						id={fileInputId}
						type="file"
						multiple
						accept="image/*,video/*,application/pdf,.doc,.docx"
						onChange={handleFileInput}
						className="hidden"
					/>
				</CardBody>
			</Card>

			{/* Upload Queue */}
			{uploadFiles.length > 0 && (
				<Card>
					<CardHeader className="flex justify-between items-center">
						<div>
							<h3 className="text-lg font-semibold">Upload Queue</h3>
							<p className="text-sm text-gray-600">
								{totalCount} files • {completedCount} completed • {failedCount}{" "}
								failed
							</p>
						</div>
						<div className="flex gap-2">
							{failedCount > 0 && (
								<Button
									size="sm"
									variant="bordered"
									color="warning"
									onPress={retryFailed}
								>
									Retry Failed
								</Button>
							)}
							{completedCount > 0 && (
								<Button size="sm" variant="bordered" onPress={clearCompleted}>
									Clear Completed
								</Button>
							)}
							<Button
								size="sm"
								color="primary"
								onPress={startUploads}
								isLoading={isUploading}
								isDisabled={
									uploadFiles.filter((f) => f.status === "pending").length === 0
								}
							>
								{isUploading ? "Uploading..." : "Start Upload"}
							</Button>
						</div>
					</CardHeader>
					<CardBody className="space-y-4">
						{uploadFiles.map((uploadFile) => (
							<div key={uploadFile.id} className="border rounded-lg p-4">
								<div className="flex items-center gap-4">
									{uploadFile.preview ? (
										<Image
											src={uploadFile.preview}
											alt={uploadFile.name}
											width={48}
											height={48}
											className="w-12 h-12 object-cover rounded"
										/>
									) : (
										getFileIcon(uploadFile.type)
									)}

									<div className="flex-1 min-w-0">
										<h4 className="font-medium truncate">{uploadFile.name}</h4>
										<p className="text-sm text-gray-500">
											{formatFileSize(uploadFile.size)} • {uploadFile.type}
										</p>

										{uploadFile.status === "uploading" && (
											<Progress
												value={uploadFile.progress}
												className="w-full mt-2"
												size="sm"
											/>
										)}

										{uploadFile.error && (
											<p className="text-sm text-red-500 mt-1">
												{uploadFile.error}
											</p>
										)}
									</div>

									<div className="flex items-center gap-2">
										{uploadFile.status === "completed" && (
											<Check className="w-5 h-5 text-green-500" />
										)}
										{uploadFile.status === "error" && (
											<X className="w-5 h-5 text-red-500" />
										)}
										{uploadFile.status === "pending" && (
											<Chip size="sm" color="default">
												Pending
											</Chip>
										)}

										<Button
											size="sm"
											variant="light"
											onPress={() => editMetadata(uploadFile)}
											isDisabled={uploadFile.status === "uploading"}
										>
											Edit
										</Button>

										<Button
											size="sm"
											variant="light"
											color="danger"
											isIconOnly
											onPress={() => removeFile(uploadFile.id)}
											isDisabled={uploadFile.status === "uploading"}
										>
											<Trash2 className="w-4 h-4" />
										</Button>
									</div>
								</div>
							</div>
						))}
					</CardBody>
				</Card>
			)}

			{/* Upload Settings Modal */}
			<Modal isOpen={isSettingsOpen} onClose={onSettingsClose} size="2xl">
				<ModalContent>
					<ModalHeader>Upload Settings</ModalHeader>
					<ModalBody className="space-y-6">
						<div>
							<h4 className="font-medium mb-3">Image Processing</h4>
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<div>
										<p className="font-medium">Auto-resize images</p>
										<p className="text-sm text-gray-500">
											Automatically resize large images on upload
										</p>
									</div>
									<Switch
										isSelected={settings.autoResize}
										onValueChange={(checked) =>
											setSettings((prev) => ({ ...prev, autoResize: checked }))
										}
									/>
								</div>

								{settings.autoResize && (
									<div className="grid grid-cols-2 gap-4 ml-6">
										<Input
											label="Max Width (px)"
											type="number"
											value={settings.maxWidth.toString()}
											onValueChange={(value) =>
												setSettings((prev) => ({
													...prev,
													maxWidth: parseInt(value) || 1920,
												}))
											}
										/>
										<Input
											label="Max Height (px)"
											type="number"
											value={settings.maxHeight.toString()}
											onValueChange={(value) =>
												setSettings((prev) => ({
													...prev,
													maxHeight: parseInt(value) || 1080,
												}))
											}
										/>
									</div>
								)}

								<div className="flex items-center gap-4">
									<Input
										label="Quality (%)"
										type="number"
										min="1"
										max="100"
										value={settings.quality.toString()}
										onValueChange={(value) =>
											setSettings((prev) => ({
												...prev,
												quality: parseInt(value) || 80,
											}))
										}
										className="w-32"
									/>
								</div>

								<div className="flex items-center justify-between">
									<div>
										<p className="font-medium">Generate thumbnails</p>
										<p className="text-sm text-gray-500">
											Create multiple thumbnail sizes automatically
										</p>
									</div>
									<Switch
										isSelected={settings.generateThumbnails}
										onValueChange={(checked) =>
											setSettings((prev) => ({
												...prev,
												generateThumbnails: checked,
											}))
										}
									/>
								</div>

								<div className="flex items-center justify-between">
									<div>
										<p className="font-medium">Extract metadata</p>
										<p className="text-sm text-gray-500">
											Automatically extract EXIF and other metadata
										</p>
									</div>
									<Switch
										isSelected={settings.extractMetadata}
										onValueChange={(checked) =>
											setSettings((prev) => ({
												...prev,
												extractMetadata: checked,
											}))
										}
									/>
								</div>
							</div>
						</div>
					</ModalBody>
					<ModalFooter>
						<Button variant="light" onPress={onSettingsClose}>
							Cancel
						</Button>
						<Button color="primary" onPress={onSettingsClose}>
							Save Settings
						</Button>
					</ModalFooter>
				</ModalContent>
			</Modal>

			{/* Metadata Edit Modal */}
			<Modal isOpen={isMetadataOpen} onClose={onMetadataClose} size="lg">
				<ModalContent>
					<ModalHeader>Edit File Metadata</ModalHeader>
					<ModalBody className="space-y-4">
						{selectedFile && (
							<>
								<div className="flex items-center gap-4 mb-4">
									{selectedFile.preview ? (
										<Image
											src={selectedFile.preview}
											alt={selectedFile.name}
											width={64}
											height={64}
											className="w-16 h-16 object-cover rounded"
										/>
									) : (
										getFileIcon(selectedFile.type)
									)}
									<div>
										<h4 className="font-medium">{selectedFile.name}</h4>
										<p className="text-sm text-gray-500">
											{formatFileSize(selectedFile.size)} • {selectedFile.type}
										</p>
									</div>
								</div>

								<Input
									label="Alt Text"
									placeholder="Describe the image for accessibility"
									value={selectedFile.metadata?.alt || ""}
									onValueChange={(value) =>
										setSelectedFile((prev) =>
											prev
												? {
														...prev,
														metadata: { ...prev.metadata, alt: value },
													}
												: null,
										)
									}
								/>

								<Input
									label="Description"
									placeholder="Optional description"
									value={selectedFile.metadata?.description || ""}
									onValueChange={(value) =>
										setSelectedFile((prev) =>
											prev
												? {
														...prev,
														metadata: { ...prev.metadata, description: value },
													}
												: null,
										)
									}
								/>

								<Input
									label="Tags"
									placeholder="Comma-separated tags"
									value={selectedFile.metadata?.tags?.join(", ") || ""}
									onValueChange={(value) =>
										setSelectedFile((prev) =>
											prev
												? {
														...prev,
														metadata: {
															...prev.metadata,
															tags: value
																.split(",")
																.map((tag) => tag.trim())
																.filter(Boolean),
														},
													}
												: null,
										)
									}
								/>
							</>
						)}
					</ModalBody>
					<ModalFooter>
						<Button variant="light" onPress={onMetadataClose}>
							Cancel
						</Button>
						<Button color="primary" onPress={saveMetadata}>
							Save Metadata
						</Button>
					</ModalFooter>
				</ModalContent>
			</Modal>
		</div>
	);
}
