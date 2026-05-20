"use client";

import {
	Button,
	Card,
	CardBody,
	CardHeader,
	Chip,
	Input,
	Select,
	SelectItem,
	Switch,
	Tab,
	Tabs,
} from "@heroui/react";
import {
	AlertCircle,
	CheckCircle,
	Cloud,
	Database,
	Image as ImageIcon,
	Save,
	Server,
	Settings,
	TestTube,
} from "lucide-react";
import { useState } from "react";

interface S3Config {
	provider: string;
	endpoint: string;
	region: string;
	accessKeyId: string;
	secretAccessKey: string;
	bucket: string;
	forcePathStyle: boolean;
	publicUrl: string;
}

interface SharpConfig {
	quality: number;
	format: string;
	resize: boolean;
	maxWidth: number;
	maxHeight: number;
	generateThumbnails: boolean;
	thumbnailSizes: number[];
	compressionLevel: number;
}

interface StorageConfig {
	s3: S3Config;
	sharp: SharpConfig;
	uploadLimits: {
		maxFileSize: number;
		allowedMimeTypes: string[];
		maxFiles: number;
	};
}

const DEFAULT_CONFIG: StorageConfig = {
	s3: {
		provider: "aws",
		endpoint: "",
		region: "us-east-1",
		accessKeyId: "",
		secretAccessKey: "",
		bucket: "",
		forcePathStyle: false,
		publicUrl: "",
	},
	sharp: {
		quality: 80,
		format: "webp",
		resize: true,
		maxWidth: 1920,
		maxHeight: 1080,
		generateThumbnails: true,
		thumbnailSizes: [150, 300, 600],
		compressionLevel: 6,
	},
	uploadLimits: {
		maxFileSize: 10485760, // 10MB
		allowedMimeTypes: [
			"image/jpeg",
			"image/png",
			"image/webp",
			"image/gif",
			"video/mp4",
			"application/pdf",
			"application/msword",
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		],
		maxFiles: 20,
	},
};

export default function StorageSettingsPage() {
	const [config, setConfig] = useState<StorageConfig>(DEFAULT_CONFIG);
	const [testStatus, setTestStatus] = useState<
		"idle" | "testing" | "success" | "error"
	>("idle");
	const [testMessage, setTestMessage] = useState("");
	const [isSaving, setIsSaving] = useState(false);

	const formatFileSize = (bytes: number): string => {
		const sizes = ["Bytes", "KB", "MB", "GB"];
		if (bytes === 0) return "0 Byte";
		const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)).toString());
		return Math.round((bytes / 1024 ** i) * 100) / 100 + " " + sizes[i];
	};

	const handleS3Change = (field: keyof S3Config, value: string | boolean) => {
		setConfig((prev) => ({
			...prev,
			s3: {
				...prev.s3,
				[field]: value,
			},
		}));
	};

	const handleSharpChange = (
		field: keyof SharpConfig,
		value: string | number | boolean | number[],
	) => {
		setConfig((prev) => ({
			...prev,
			sharp: {
				...prev.sharp,
				[field]: value,
			},
		}));
	};

	const handleUploadLimitsChange = (
		field: keyof StorageConfig["uploadLimits"],
		value: number | string[],
	) => {
		setConfig((prev) => ({
			...prev,
			uploadLimits: {
				...prev.uploadLimits,
				[field]: value,
			},
		}));
	};

	const testS3Connection = async () => {
		setTestStatus("testing");
		setTestMessage("Testing S3 connection...");

		try {
			// Mock API call - replace with actual endpoint
			const response = await fetch("/api/storage/test-connection", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(config.s3),
			});

			if (response.ok) {
				setTestStatus("success");
				setTestMessage("Connection successful! Bucket is accessible.");
			} else {
				const error = await response.json();
				setTestStatus("error");
				setTestMessage(`Connection failed: ${error.message}`);
			}
		} catch (_error) {
			setTestStatus("error");
			setTestMessage("Connection failed: Network error");
		}
	};

	const saveConfiguration = async () => {
		setIsSaving(true);

		try {
			// Mock API call - replace with actual endpoint
			const response = await fetch("/api/storage/config", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(config),
			});

			if (response.ok) {
				// Show success message
				console.log("Configuration saved successfully");
			} else {
				throw new Error("Failed to save configuration");
			}
		} catch (error) {
			console.error("Error saving configuration:", error);
		} finally {
			setIsSaving(false);
		}
	};

	const getTestStatusIcon = () => {
		switch (testStatus) {
			case "testing":
				return (
					<div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" />
				);
			case "success":
				return <CheckCircle className="w-4 h-4 text-green-500" />;
			case "error":
				return <AlertCircle className="w-4 h-4 text-red-500" />;
			default:
				return <TestTube className="w-4 h-4" />;
		}
	};

	return (
		<div className="p-6 max-w-4xl mx-auto">
			<div className="flex justify-between items-center mb-6">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">Storage Settings</h1>
					<p className="text-gray-600 mt-1">
						Configure S3 storage, image processing, and upload settings
					</p>
				</div>
				<div className="flex gap-3">
					<Button
						variant="bordered"
						startContent={getTestStatusIcon()}
						onPress={testS3Connection}
						isDisabled={testStatus === "testing"}
					>
						{testStatus === "testing" ? "Testing..." : "Test Connection"}
					</Button>
					<Button
						color="primary"
						startContent={<Save className="w-4 h-4" />}
						onPress={saveConfiguration}
						isLoading={isSaving}
					>
						Save Configuration
					</Button>
				</div>
			</div>

			{testMessage && (
				<Card
					className={`mb-6 ${
						testStatus === "success"
							? "border-green-200 bg-green-50"
							: testStatus === "error"
								? "border-red-200 bg-red-50"
								: "border-blue-200 bg-blue-50"
					}`}
				>
					<CardBody className="py-3">
						<div className="flex items-center gap-2">
							{getTestStatusIcon()}
							<span
								className={`text-sm ${
									testStatus === "success"
										? "text-green-700"
										: testStatus === "error"
											? "text-red-700"
											: "text-blue-700"
								}`}
							>
								{testMessage}
							</span>
						</div>
					</CardBody>
				</Card>
			)}

			<Tabs aria-label="Storage configuration tabs" className="w-full">
				<Tab
					key="s3"
					title={
						<div className="flex items-center gap-2">
							<Cloud className="w-4 h-4" />
							S3 Configuration
						</div>
					}
				>
					<Card>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Server className="w-5 h-5" />
								<div>
									<h3 className="text-lg font-semibold">S3 Storage Settings</h3>
									<p className="text-sm text-gray-600">
										Configure your S3-compatible storage provider
									</p>
								</div>
							</div>
						</CardHeader>
						<CardBody className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Select
									label="Storage Provider"
									selectedKeys={[config.s3.provider]}
									onSelectionChange={(keys) =>
										handleS3Change("provider", Array.from(keys)[0] as string)
									}
								>
									<SelectItem key="aws">Amazon S3</SelectItem>
									<SelectItem key="minio">MinIO</SelectItem>
									<SelectItem key="digitalocean">
										DigitalOcean Spaces
									</SelectItem>
									<SelectItem key="cloudflare">Cloudflare R2</SelectItem>
									<SelectItem key="custom">Custom S3-Compatible</SelectItem>
								</Select>

								<Input
									label="Region"
									placeholder="us-east-1"
									value={config.s3.region}
									onValueChange={(value) => handleS3Change("region", value)}
									startContent={<Database className="w-4 h-4 text-gray-400" />}
								/>
							</div>

							{config.s3.provider === "custom" && (
								<Input
									label="Endpoint URL"
									placeholder="https://your-s3-endpoint.com"
									value={config.s3.endpoint}
									onValueChange={(value) => handleS3Change("endpoint", value)}
									startContent={<Server className="w-4 h-4 text-gray-400" />}
								/>
							)}

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Input
									label="Access Key ID"
									placeholder="Your access key"
									value={config.s3.accessKeyId}
									onValueChange={(value) =>
										handleS3Change("accessKeyId", value)
									}
									type="password"
								/>

								<Input
									label="Secret Access Key"
									placeholder="Your secret key"
									value={config.s3.secretAccessKey}
									onValueChange={(value) =>
										handleS3Change("secretAccessKey", value)
									}
									type="password"
								/>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Input
									label="Bucket Name"
									placeholder="my-bucket"
									value={config.s3.bucket}
									onValueChange={(value) => handleS3Change("bucket", value)}
								/>

								<Input
									label="Public URL (optional)"
									placeholder="https://cdn.example.com"
									value={config.s3.publicUrl}
									onValueChange={(value) => handleS3Change("publicUrl", value)}
								/>
							</div>

							<div className="flex items-center justify-between">
								<div className="space-y-1">
									<p className="text-sm font-medium">Force Path Style</p>
									<p className="text-xs text-gray-500">
										Enable for MinIO and some S3-compatible services
									</p>
								</div>
								<Switch
									isSelected={config.s3.forcePathStyle}
									onValueChange={(value) =>
										handleS3Change("forcePathStyle", value)
									}
								/>
							</div>
						</CardBody>
					</Card>
				</Tab>

				<Tab
					key="sharp"
					title={
						<div className="flex items-center gap-2">
							<ImageIcon className="w-4 h-4" />
							Image Processing
						</div>
					}
				>
					<Card>
						<CardHeader>
							<div className="flex items-center gap-2">
								<ImageIcon className="w-5 h-5" />
								<div>
									<h3 className="text-lg font-semibold">
										Sharp.js Configuration
									</h3>
									<p className="text-sm text-gray-600">
										Configure automatic image processing and optimization
									</p>
								</div>
							</div>
						</CardHeader>
						<CardBody className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
								<Input
									label="Quality (%)"
									placeholder="80"
									value={config.sharp.quality.toString()}
									onValueChange={(value) =>
										handleSharpChange("quality", parseInt(value) || 80)
									}
									type="number"
									min="1"
									max="100"
								/>

								<Select
									label="Output Format"
									selectedKeys={[config.sharp.format]}
									onSelectionChange={(keys) =>
										handleSharpChange("format", Array.from(keys)[0] as string)
									}
								>
									<SelectItem key="webp">WebP</SelectItem>
									<SelectItem key="jpeg">JPEG</SelectItem>
									<SelectItem key="png">PNG</SelectItem>
									<SelectItem key="avif">AVIF</SelectItem>
								</Select>

								<Input
									label="Compression Level"
									placeholder="6"
									value={config.sharp.compressionLevel.toString()}
									onValueChange={(value) =>
										handleSharpChange("compressionLevel", parseInt(value) || 6)
									}
									type="number"
									min="1"
									max="9"
								/>
							</div>

							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<div className="space-y-1">
										<p className="text-sm font-medium">Enable Auto-Resize</p>
										<p className="text-xs text-gray-500">
											Automatically resize large images on upload
										</p>
									</div>
									<Switch
										isSelected={config.sharp.resize}
										onValueChange={(value) =>
											handleSharpChange("resize", value)
										}
									/>
								</div>

								{config.sharp.resize && (
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="Max Width (px)"
											placeholder="1920"
											value={config.sharp.maxWidth.toString()}
											onValueChange={(value) =>
												handleSharpChange("maxWidth", parseInt(value) || 1920)
											}
											type="number"
										/>

										<Input
											label="Max Height (px)"
											placeholder="1080"
											value={config.sharp.maxHeight.toString()}
											onValueChange={(value) =>
												handleSharpChange("maxHeight", parseInt(value) || 1080)
											}
											type="number"
										/>
									</div>
								)}

								<div className="flex items-center justify-between">
									<div className="space-y-1">
										<p className="text-sm font-medium">Generate Thumbnails</p>
										<p className="text-xs text-gray-500">
											Create multiple thumbnail sizes automatically
										</p>
									</div>
									<Switch
										isSelected={config.sharp.generateThumbnails}
										onValueChange={(value) =>
											handleSharpChange("generateThumbnails", value)
										}
									/>
								</div>

								{config.sharp.generateThumbnails && (
									<div>
										<p className="text-sm font-medium mb-2">
											Thumbnail Sizes (px)
										</p>
										<div className="flex flex-wrap gap-2 mb-3">
											{config.sharp.thumbnailSizes.map((size) => (
												<Chip
													key={`thumb-${size}`}
													onClose={() => {
														const newSizes = config.sharp.thumbnailSizes.filter(
															(s) => s !== size,
														);
														handleSharpChange("thumbnailSizes", newSizes);
													}}
													variant="flat"
												>
													{size}px
												</Chip>
											))}
										</div>
										<Input
											placeholder="Add thumbnail size (e.g., 400)"
											onKeyPress={(e) => {
												if (e.key === "Enter") {
													const input = e.target as HTMLInputElement;
													const size = parseInt(input.value);
													if (
														size &&
														!config.sharp.thumbnailSizes.includes(size)
													) {
														handleSharpChange("thumbnailSizes", [
															...config.sharp.thumbnailSizes,
															size,
														]);
														input.value = "";
													}
												}
											}}
										/>
									</div>
								)}
							</div>
						</CardBody>
					</Card>
				</Tab>

				<Tab
					key="limits"
					title={
						<div className="flex items-center gap-2">
							<Settings className="w-4 h-4" />
							Upload Limits
						</div>
					}
				>
					<Card>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Settings className="w-5 h-5" />
								<div>
									<h3 className="text-lg font-semibold">Upload Restrictions</h3>
									<p className="text-sm text-gray-600">
										Configure file size limits and allowed file types
									</p>
								</div>
							</div>
						</CardHeader>
						<CardBody className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<p className="text-sm font-medium mb-2">Max File Size</p>
									<Input
										placeholder="10485760"
										value={config.uploadLimits.maxFileSize.toString()}
										onValueChange={(value) =>
											handleUploadLimitsChange(
												"maxFileSize",
												parseInt(value) || 10485760,
											)
										}
										type="number"
										description={formatFileSize(
											config.uploadLimits.maxFileSize,
										)}
									/>
								</div>

								<div>
									<p className="text-sm font-medium mb-2">
										Max Files per Upload
									</p>
									<Input
										placeholder="20"
										value={config.uploadLimits.maxFiles.toString()}
										onValueChange={(value) =>
											handleUploadLimitsChange(
												"maxFiles",
												parseInt(value) || 20,
											)
										}
										type="number"
									/>
								</div>
							</div>

							<div>
								<p className="text-sm font-medium mb-2">Allowed MIME Types</p>
								<div className="flex flex-wrap gap-2 mb-3">
									{config.uploadLimits.allowedMimeTypes.map((mimeType) => (
										<Chip
											key={`mime-${mimeType}`}
											onClose={() => {
												const newTypes =
													config.uploadLimits.allowedMimeTypes.filter(
														(type) => type !== mimeType,
													);
												handleUploadLimitsChange("allowedMimeTypes", newTypes);
											}}
											variant="flat"
											size="sm"
										>
											{mimeType}
										</Chip>
									))}
								</div>
								<Input
									placeholder="Add MIME type (e.g., image/svg+xml)"
									onKeyPress={(e) => {
										if (e.key === "Enter") {
											const input = e.target as HTMLInputElement;
											const mimeType = input.value.trim();
											if (
												mimeType &&
												!config.uploadLimits.allowedMimeTypes.includes(mimeType)
											) {
												handleUploadLimitsChange("allowedMimeTypes", [
													...config.uploadLimits.allowedMimeTypes,
													mimeType,
												]);
												input.value = "";
											}
										}
									}}
								/>
							</div>

							<div className="bg-gray-50 p-4 rounded-lg">
								<h4 className="font-medium mb-2">Common MIME Types</h4>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
									<div>
										<p>
											<strong>Images:</strong> image/jpeg, image/png,
											image/webp, image/gif
										</p>
										<p>
											<strong>Videos:</strong> video/mp4, video/webm,
											video/quicktime
										</p>
									</div>
									<div>
										<p>
											<strong>Documents:</strong> application/pdf, text/plain
										</p>
										<p>
											<strong>Office:</strong> application/msword,
											application/vnd.openxmlformats-officedocument.wordprocessingml.document
										</p>
									</div>
								</div>
							</div>
						</CardBody>
					</Card>
				</Tab>
			</Tabs>
		</div>
	);
}
