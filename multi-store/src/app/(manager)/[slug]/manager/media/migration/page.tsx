"use client";

import {
	Button,
	Card,
	CardBody,
	CardHeader,
	Checkbox,
	CheckboxGroup,
	Input,
	Progress,
	Radio,
	RadioGroup,
	Select,
	SelectItem,
	Switch,
} from "@heroui/react";
import {
	Cloud,
	Download,
	FolderOpen,
	Server,
	TestTube,
	Upload,
} from "lucide-react";
import { useState } from "react";

interface S3Object {
	key: string;
	size: number;
	lastModified: Date;
}

interface BucketInfo {
	name: string;
	objectCount: number;
	totalSize: number;
}

interface StorageConfig {
	endpoint: string;
	region: string;
	accessKeyId: string;
	secretAccessKey: string;
	bucket: string;
	forcePathStyle: boolean;
}

interface StorageProfile {
	name: string;
	sourceConfig: StorageConfig;
	destinationConfig: StorageConfig;
	pathPrefix: string;
	migrationOption: "overwrite" | "skip" | "rename";
}

const MOCK_OBJECTS: S3Object[] = [
	{
		key: "uploads/hero-banner.jpg",
		size: 1024000,
		lastModified: new Date("2024-01-15"),
	},
	{
		key: "uploads/products/product-1.png",
		size: 512000,
		lastModified: new Date("2024-01-14"),
	},
	{
		key: "uploads/documents/catalog.pdf",
		size: 2048000,
		lastModified: new Date("2024-01-13"),
	},
	{
		key: "avatars/user-123.jpg",
		size: 256000,
		lastModified: new Date("2024-01-12"),
	},
];

export default function StorageMigrationPage() {
	const [sourceConfig, setSourceConfig] = useState<StorageConfig>({
		endpoint: "",
		region: "us-east-1",
		accessKeyId: "",
		secretAccessKey: "",
		bucket: "",
		forcePathStyle: false,
	});

	const [destinationConfig, setDestinationConfig] = useState<StorageConfig>({
		endpoint: "",
		region: "us-east-1",
		accessKeyId: "",
		secretAccessKey: "",
		bucket: "",
		forcePathStyle: false,
	});

	const [sourceStatus, setSourceStatus] = useState("");
	const [destinationStatus, setDestinationStatus] = useState("");
	const [bucketInfo, setBucketInfo] = useState<BucketInfo | null>(null);
	const [objects, setObjects] = useState<S3Object[]>([]);
	const [selectedObjects, setSelectedObjects] = useState<string[]>([]);
	const [migrationOption, setMigrationOption] = useState("overwrite");
	const [migrationProgress, setMigrationProgress] = useState(0);
	const [migrationMessage, setMigrationMessage] = useState("");
	const [migrationMode, setMigrationMode] = useState("bucket");
	const [uploadFiles, setUploadFiles] = useState<FileList | null>(null);
	const [pathPrefix, setPathPrefix] = useState("");
	const [profiles, setProfiles] = useState<StorageProfile[]>([]);
	const [selectedProfile, setSelectedProfile] = useState("");
	const [profileName, setProfileName] = useState("");

	const formatFileSize = (bytes: number): string => {
		const sizes = ["Bytes", "KB", "MB", "GB"];
		if (bytes === 0) return "0 Byte";
		const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)).toString());
		return Math.round((bytes / 1024 ** i) * 100) / 100 + " " + sizes[i];
	};

	const testConnection = async (
		config: StorageConfig,
		setStatus: (status: string) => void,
		_type: "source" | "destination",
	) => {
		setStatus("Testing...");

		try {
			await new Promise((resolve) => setTimeout(resolve, 1500));

			if (
				config.endpoint &&
				config.accessKeyId &&
				config.secretAccessKey &&
				config.bucket
			) {
				setStatus("Connected - Bucket exists");
			} else {
				setStatus("Connection failed: Missing configuration");
			}
		} catch (_error) {
			setStatus("Connection failed: Network error");
		}
	};

	const loadBucketContents = async () => {
		// Mock loading bucket contents
		await new Promise((resolve) => setTimeout(resolve, 1000));
		setObjects(MOCK_OBJECTS);
		setBucketInfo({
			name: sourceConfig.bucket,
			objectCount: MOCK_OBJECTS.length,
			totalSize: MOCK_OBJECTS.reduce((sum, obj) => sum + obj.size, 0),
		});
	};

	const startMigration = async () => {
		setMigrationProgress(0);
		setMigrationMessage("Starting storage migration...");

		// Simulate migration progress
		for (let i = 0; i <= 100; i += 5) {
			await new Promise((resolve) => setTimeout(resolve, 300));
			setMigrationProgress(i);
			if (i === 25) setMigrationMessage("Migrating hero-banner.jpg...");
			if (i === 50) setMigrationMessage("Migrating product images...");
			if (i === 75) setMigrationMessage("Migrating documents...");
			if (i === 100) setMigrationMessage("Migration completed successfully!");
		}
	};

	const startDownload = async () => {
		setMigrationProgress(0);
		setMigrationMessage("Preparing download...");

		// Simulate download progress
		for (let i = 0; i <= 100; i += 10) {
			await new Promise((resolve) => setTimeout(resolve, 200));
			setMigrationProgress(i);
			if (i === 50) setMigrationMessage("Compressing files...");
			if (i === 100) setMigrationMessage("Download ready!");
		}
	};

	const startUpload = async () => {
		if (!uploadFiles || uploadFiles.length === 0) {
			return;
		}

		setMigrationProgress(0);
		setMigrationMessage("Starting file upload...");

		// Simulate upload progress
		for (let i = 0; i <= 100; i += 8) {
			await new Promise((resolve) => setTimeout(resolve, 250));
			setMigrationProgress(i);
			if (i === 30) setMigrationMessage(`Uploading ${uploadFiles[0]?.name}...`);
			if (i === 70) setMigrationMessage("Processing uploads...");
			if (i === 100) setMigrationMessage("Upload completed successfully!");
		}
	};

	const saveProfile = () => {
		if (!profileName || !sourceConfig.endpoint || !destinationConfig.endpoint)
			return;

		const newProfile: StorageProfile = {
			name: profileName,
			sourceConfig,
			destinationConfig,
			pathPrefix,
			migrationOption: migrationOption as "overwrite" | "skip" | "rename",
		};

		setProfiles((prev) => [
			...prev.filter((p) => p.name !== profileName),
			newProfile,
		]);
		setProfileName("");
	};

	const loadProfile = (profile: StorageProfile) => {
		setSourceConfig(profile.sourceConfig);
		setDestinationConfig(profile.destinationConfig);
		setPathPrefix(profile.pathPrefix);
		setMigrationOption(profile.migrationOption);
		setObjects([]);
		setBucketInfo(null);
	};

	const handleSourceConfigChange = (
		field: keyof StorageConfig,
		value: string | boolean,
	) => {
		setSourceConfig((prev) => ({ ...prev, [field]: value }));
	};

	const handleDestinationConfigChange = (
		field: keyof StorageConfig,
		value: string | boolean,
	) => {
		setDestinationConfig((prev) => ({ ...prev, [field]: value }));
	};

	return (
		<div className="p-6 max-w-6xl mx-auto">
			<div className="flex justify-between items-center mb-6">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">
						Storage Migration
					</h1>
					<p className="text-gray-600 mt-1">
						Migrate files between S3-compatible storage services
					</p>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
				{/* Profile Management Sidebar */}
				<div className="lg:col-span-1">
					<Card>
						<CardHeader>
							<h3 className="text-lg font-semibold">Saved Profiles</h3>
							<p className="text-sm text-gray-600">
								Manage storage configurations
							</p>
						</CardHeader>
						<CardBody className="space-y-4">
							{profiles.length > 0 && (
								<Select
									label="Load Profile"
									placeholder="Select a profile"
									value={selectedProfile}
									onChange={(e) => {
										const profileName = e.target.value;
										setSelectedProfile(profileName);
										const profile = profiles.find(
											(p) => p.name === profileName,
										);
										if (profile) loadProfile(profile);
									}}
								>
									{profiles.map((profile) => (
										<SelectItem key={profile.name}>{profile.name}</SelectItem>
									))}
								</Select>
							)}

							<div className="space-y-2">
								<Input
									label="Profile Name"
									placeholder="Enter profile name"
									value={profileName}
									onValueChange={setProfileName}
								/>
								<Button
									size="sm"
									color="primary"
									startContent={<Cloud className="w-4 h-4" />}
									onPress={saveProfile}
									isDisabled={
										!profileName ||
										!sourceConfig.endpoint ||
										!destinationConfig.endpoint
									}
									fullWidth
								>
									Save Profile
								</Button>
							</div>
						</CardBody>
					</Card>
				</div>

				{/* Main Content */}
				<div className="lg:col-span-3 space-y-6">
					{/* Destination Storage */}
					<Card>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Cloud className="w-5 h-5" />
								<div>
									<h3 className="text-lg font-semibold">Destination Storage</h3>
									<p className="text-sm text-gray-600">
										Configure the destination S3-compatible storage
									</p>
								</div>
							</div>
						</CardHeader>
						<CardBody className="space-y-4">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Input
									label="Endpoint URL"
									placeholder="https://s3.amazonaws.com"
									value={destinationConfig.endpoint}
									onValueChange={(value) =>
										handleDestinationConfigChange("endpoint", value)
									}
								/>
								<Input
									label="Region"
									placeholder="us-east-1"
									value={destinationConfig.region}
									onValueChange={(value) =>
										handleDestinationConfigChange("region", value)
									}
								/>
								<Input
									label="Access Key ID"
									placeholder="Your access key"
									value={destinationConfig.accessKeyId}
									onValueChange={(value) =>
										handleDestinationConfigChange("accessKeyId", value)
									}
									type="password"
								/>
								<Input
									label="Secret Access Key"
									placeholder="Your secret key"
									value={destinationConfig.secretAccessKey}
									onValueChange={(value) =>
										handleDestinationConfigChange("secretAccessKey", value)
									}
									type="password"
								/>
								<Input
									label="Bucket Name"
									placeholder="destination-bucket"
									value={destinationConfig.bucket}
									onValueChange={(value) =>
										handleDestinationConfigChange("bucket", value)
									}
								/>
								<div className="flex items-end gap-2">
									<Button
										variant="bordered"
										startContent={<TestTube className="w-4 h-4" />}
										onPress={() =>
											testConnection(
												destinationConfig,
												setDestinationStatus,
												"destination",
											)
										}
										isDisabled={
											!destinationConfig.endpoint || !destinationConfig.bucket
										}
									>
										Test
									</Button>
								</div>
							</div>
							{destinationStatus && (
								<p
									className={`text-sm ${
										destinationStatus.includes("Connected")
											? "text-green-600"
											: destinationStatus.includes("Testing")
												? "text-blue-600"
												: "text-red-600"
									}`}
								>
									{destinationStatus}
								</p>
							)}
							<div className="flex items-center gap-2">
								<Switch
									size="sm"
									isSelected={destinationConfig.forcePathStyle}
									onValueChange={(checked) =>
										handleDestinationConfigChange("forcePathStyle", checked)
									}
								/>
								<span className="text-sm">Force Path Style (for MinIO)</span>
							</div>
						</CardBody>
					</Card>

					{/* Source Configuration */}
					<Card>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Server className="w-5 h-5" />
								<h3 className="text-lg font-semibold">Source</h3>
							</div>
						</CardHeader>
						<CardBody className="space-y-4">
							<RadioGroup
								orientation="horizontal"
								value={migrationMode}
								onValueChange={setMigrationMode}
							>
								<Radio value="bucket">From Storage Bucket</Radio>
								<Radio value="files">From Local Files</Radio>
							</RadioGroup>

							{migrationMode === "bucket" && (
								<div className="space-y-4">
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="Endpoint URL"
											placeholder="https://s3.amazonaws.com"
											value={sourceConfig.endpoint}
											onValueChange={(value) =>
												handleSourceConfigChange("endpoint", value)
											}
										/>
										<Input
											label="Region"
											placeholder="us-east-1"
											value={sourceConfig.region}
											onValueChange={(value) =>
												handleSourceConfigChange("region", value)
											}
										/>
										<Input
											label="Access Key ID"
											placeholder="Your access key"
											value={sourceConfig.accessKeyId}
											onValueChange={(value) =>
												handleSourceConfigChange("accessKeyId", value)
											}
											type="password"
										/>
										<Input
											label="Secret Access Key"
											placeholder="Your secret key"
											value={sourceConfig.secretAccessKey}
											onValueChange={(value) =>
												handleSourceConfigChange("secretAccessKey", value)
											}
											type="password"
										/>
										<Input
											label="Bucket Name"
											placeholder="source-bucket"
											value={sourceConfig.bucket}
											onValueChange={(value) =>
												handleSourceConfigChange("bucket", value)
											}
										/>
										<div className="flex items-end gap-2">
											<Button
												variant="bordered"
												startContent={<TestTube className="w-4 h-4" />}
												onPress={() =>
													testConnection(
														sourceConfig,
														setSourceStatus,
														"source",
													)
												}
												isDisabled={
													!sourceConfig.endpoint || !sourceConfig.bucket
												}
											>
												Test
											</Button>
										</div>
									</div>
									{sourceStatus && (
										<p
											className={`text-sm ${
												sourceStatus.includes("Connected")
													? "text-green-600"
													: sourceStatus.includes("Testing")
														? "text-blue-600"
														: "text-red-600"
											}`}
										>
											{sourceStatus}
										</p>
									)}
									<div className="flex items-center gap-2">
										<Switch
											size="sm"
											isSelected={sourceConfig.forcePathStyle}
											onValueChange={(checked) =>
												handleSourceConfigChange("forcePathStyle", checked)
											}
										/>
										<span className="text-sm">
											Force Path Style (for MinIO)
										</span>
									</div>

									<Input
										label="Path Prefix (Optional)"
										placeholder="folder/subfolder/"
										value={pathPrefix}
										onValueChange={setPathPrefix}
									/>

									{sourceStatus.includes("Connected") && (
										<Button
											startContent={<FolderOpen className="w-4 h-4" />}
											onPress={loadBucketContents}
											variant="bordered"
											size="sm"
										>
											Load Bucket Contents
										</Button>
									)}
								</div>
							)}

							{migrationMode === "files" && (
								<div className="space-y-4">
									<Input
										type="file"
										multiple
										label="Select Files"
										onChange={(e) => setUploadFiles(e.target.files)}
									/>
									<Input
										label="Destination Path Prefix (Optional)"
										placeholder="folder/subfolder/"
										value={pathPrefix}
										onValueChange={setPathPrefix}
									/>
								</div>
							)}
						</CardBody>
					</Card>

					{/* Bucket Contents */}
					{bucketInfo && objects.length > 0 && migrationMode === "bucket" && (
						<Card>
							<CardHeader>
								<h3 className="text-lg font-semibold">Bucket Contents</h3>
								<p className="text-sm text-gray-600">
									{bucketInfo.objectCount} objects,{" "}
									{formatFileSize(bucketInfo.totalSize)} total
								</p>
							</CardHeader>
							<CardBody>
								<CheckboxGroup
									value={selectedObjects}
									onValueChange={setSelectedObjects}
								>
									{objects.map((object) => (
										<div
											key={object.key}
											className="flex items-center justify-between p-2 border rounded"
										>
											<Checkbox value={object.key}>
												<div>
													<p className="font-medium">{object.key}</p>
													<p className="text-sm text-gray-500">
														{formatFileSize(object.size)} •{" "}
														{object.lastModified.toLocaleDateString()}
													</p>
												</div>
											</Checkbox>
										</div>
									))}
								</CheckboxGroup>
							</CardBody>
						</Card>
					)}

					{/* Migration Options */}
					{(selectedObjects.length > 0 || migrationMode === "files") && (
						<Card>
							<CardHeader>
								<h3 className="text-lg font-semibold">Migration Options</h3>
							</CardHeader>
							<CardBody className="space-y-4">
								<RadioGroup
									value={migrationOption}
									onValueChange={setMigrationOption}
								>
									<Radio value="overwrite">
										<div>
											<p className="font-medium">Overwrite</p>
											<p className="text-sm text-gray-500">
												Existing files with the same key will be overwritten
											</p>
										</div>
									</Radio>
									<Radio value="skip">
										<div>
											<p className="font-medium">Skip Existing</p>
											<p className="text-sm text-gray-500">
												Files that already exist will be skipped
											</p>
										</div>
									</Radio>
									<Radio value="rename">
										<div>
											<p className="font-medium">Rename Duplicates</p>
											<p className="text-sm text-gray-500">
												Duplicate files will be renamed with a timestamp suffix
											</p>
										</div>
									</Radio>
								</RadioGroup>

								<div className="flex gap-3">
									{migrationMode === "bucket" && (
										<>
											<Button
												color="primary"
												startContent={<Upload className="w-4 h-4" />}
												onPress={startMigration}
												isDisabled={selectedObjects.length === 0}
											>
												Migrate Files
											</Button>
											<Button
												variant="bordered"
												startContent={<Download className="w-4 h-4" />}
												onPress={startDownload}
												isDisabled={selectedObjects.length === 0}
											>
												Download as Zip
											</Button>
										</>
									)}
									{migrationMode === "files" && (
										<Button
											color="primary"
											startContent={<Upload className="w-4 h-4" />}
											onPress={startUpload}
											isDisabled={
												!uploadFiles ||
												uploadFiles.length === 0 ||
												!destinationStatus.includes("Connected")
											}
										>
											Upload Files
										</Button>
									)}
								</div>
							</CardBody>
						</Card>
					)}

					{/* Progress */}
					{migrationMessage && (
						<Card>
							<CardHeader>
								<h3 className="text-lg font-semibold">Migration Progress</h3>
							</CardHeader>
							<CardBody>
								<Progress value={migrationProgress} className="mb-3" />
								<p className="text-sm text-gray-600">{migrationMessage}</p>
							</CardBody>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
}
