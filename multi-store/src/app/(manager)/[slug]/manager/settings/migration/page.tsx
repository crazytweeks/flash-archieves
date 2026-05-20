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
} from "@heroui/react";
import {
	Database,
	Download,
	FileDown,
	Play,
	RefreshCw,
	TestTube,
	Upload,
} from "lucide-react";
import { useState } from "react";

interface Collection {
	name: string;
	count: number;
}

interface MigrationProfile {
	name: string;
	sourceUrl: string;
	destinationUrl: string;
	collections: string[];
	migrationOption: "overwrite" | "add" | "update";
}

export default function DatabaseMigrationPage() {
	const [sourceUrl, setSourceUrl] = useState("");
	const [destinationUrl, setDestinationUrl] = useState("");
	const [sourceStatus, setSourceStatus] = useState("");
	const [destinationStatus, setDestinationStatus] = useState("");
	const [collections, setCollections] = useState<Collection[]>([]);
	const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
	const [migrationOption, setMigrationOption] = useState("overwrite");
	const [migrationProgress, setMigrationProgress] = useState(0);
	const [migrationMessage, setMigrationMessage] = useState("");
	const [migrationMode, setMigrationMode] = useState("db");
	const [importFile, setImportFile] = useState<File | null>(null);
	const [profiles, setProfiles] = useState<MigrationProfile[]>([]);
	const [selectedProfile, setSelectedProfile] = useState("");
	const [profileName, setProfileName] = useState("");

	const testConnection = async (
		url: string,
		setStatus: (status: string) => void,
	) => {
		setStatus("Testing...");

		try {
			// Mock API call for now
			await new Promise((resolve) => setTimeout(resolve, 1500));

			if (url.includes("mongodb://") || url.includes("mongodb+srv://")) {
				setStatus("Connected");
			} else {
				setStatus("Connection failed: Invalid MongoDB URL");
			}
		} catch (_error) {
			setStatus("Connection failed: Network error");
		}
	};

	const loadCollections = async () => {
		if (!sourceUrl) return;

		try {
			// Mock collections data
			await new Promise((resolve) => setTimeout(resolve, 1000));
			setCollections([
				{ name: "users", count: 1250 },
				{ name: "products", count: 856 },
				{ name: "orders", count: 2341 },
				{ name: "media", count: 689 },
				{ name: "pages", count: 45 },
			]);
		} catch (_error) {
			console.error("Failed to load collections:", _error);
		}
	};

	const startMigration = async () => {
		setMigrationProgress(0);
		setMigrationMessage("Starting migration...");

		// Simulate migration progress
		for (let i = 0; i <= 100; i += 5) {
			await new Promise((resolve) => setTimeout(resolve, 200));
			setMigrationProgress(i);
			if (i === 25) setMigrationMessage("Migrating users collection...");
			if (i === 50) setMigrationMessage("Migrating products collection...");
			if (i === 75) setMigrationMessage("Migrating orders collection...");
			if (i === 100) setMigrationMessage("Migration completed successfully!");
		}
	};

	const startExport = async () => {
		setMigrationProgress(0);
		setMigrationMessage("Preparing export...");

		// Simulate export progress
		for (let i = 0; i <= 100; i += 10) {
			await new Promise((resolve) => setTimeout(resolve, 300));
			setMigrationProgress(i);
			if (i === 50) setMigrationMessage("Compressing data...");
			if (i === 100) setMigrationMessage("Export ready for download!");
		}
	};

	const startImport = async () => {
		if (!importFile) return;

		setMigrationProgress(0);
		setMigrationMessage("Processing zip file...");

		// Simulate import progress
		for (let i = 0; i <= 100; i += 8) {
			await new Promise((resolve) => setTimeout(resolve, 250));
			setMigrationProgress(i);
			if (i === 30) setMigrationMessage("Extracting collections...");
			if (i === 70) setMigrationMessage("Importing data...");
			if (i === 100) setMigrationMessage("Import completed successfully!");
		}
	};

	const saveProfile = () => {
		if (!profileName || !sourceUrl || !destinationUrl) return;

		const newProfile: MigrationProfile = {
			name: profileName,
			sourceUrl,
			destinationUrl,
			collections: selectedCollections,
			migrationOption: migrationOption as "overwrite" | "add" | "update",
		};

		setProfiles((prev) => [
			...prev.filter((p) => p.name !== profileName),
			newProfile,
		]);
		setProfileName("");
	};

	const loadProfile = (profile: MigrationProfile) => {
		setSourceUrl(profile.sourceUrl);
		setDestinationUrl(profile.destinationUrl);
		setSelectedCollections(profile.collections);
		setMigrationOption(profile.migrationOption);
		setCollections([]);
		setSourceStatus("");
		setDestinationStatus("");
	};

	return (
		<div className="p-6 max-w-6xl mx-auto">
			<div className="flex justify-between items-center mb-6">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">
						Database Migration
					</h1>
					<p className="text-gray-600 mt-1">
						Migrate data between MongoDB instances or from zip backups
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
								Manage migration configurations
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
									startContent={<Database className="w-4 h-4" />}
									onPress={saveProfile}
									isDisabled={!profileName || !sourceUrl || !destinationUrl}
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
					{/* Migration Mode */}
					<Card>
						<CardHeader>
							<h3 className="text-lg font-semibold">Migration Type</h3>
						</CardHeader>
						<CardBody>
							<RadioGroup
								orientation="horizontal"
								value={migrationMode}
								onValueChange={setMigrationMode}
							>
								<Radio value="db">Database to Database</Radio>
								<Radio value="zip">Import from Zip</Radio>
							</RadioGroup>
						</CardBody>
					</Card>

					{/* Database Configuration */}
					{migrationMode === "db" && (
						<>
							{/* Source Database */}
							<Card>
								<CardHeader>
									<div className="flex items-center gap-2">
										<Database className="w-5 h-5" />
										<div>
											<h3 className="text-lg font-semibold">Source Database</h3>
											<p className="text-sm text-gray-600">
												MongoDB instance to migrate data from
											</p>
										</div>
									</div>
								</CardHeader>
								<CardBody className="space-y-4">
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="MongoDB URL"
											placeholder="mongodb://localhost:27017/source-db"
											value={sourceUrl}
											onValueChange={setSourceUrl}
										/>
										<div className="flex items-end gap-2">
											<Button
												variant="bordered"
												startContent={<TestTube className="w-4 h-4" />}
												onPress={() =>
													testConnection(sourceUrl, setSourceStatus)
												}
												isDisabled={!sourceUrl}
											>
												Test
											</Button>
										</div>
									</div>
									{sourceStatus && (
										<p
											className={`text-sm ${
												sourceStatus === "Connected"
													? "text-green-600"
													: sourceStatus.includes("Testing")
														? "text-blue-600"
														: "text-red-600"
											}`}
										>
											{sourceStatus}
										</p>
									)}

									{sourceStatus === "Connected" && (
										<Button
											startContent={<RefreshCw className="w-4 h-4" />}
											onPress={loadCollections}
											variant="bordered"
											size="sm"
										>
											Load Collections
										</Button>
									)}
								</CardBody>
							</Card>

							{/* Destination Database */}
							<Card>
								<CardHeader>
									<div className="flex items-center gap-2">
										<Database className="w-5 h-5" />
										<div>
											<h3 className="text-lg font-semibold">
												Destination Database
											</h3>
											<p className="text-sm text-gray-600">
												Target MongoDB instance for migration
											</p>
										</div>
									</div>
								</CardHeader>
								<CardBody className="space-y-4">
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="MongoDB URL"
											placeholder="mongodb://localhost:27017/destination-db"
											value={destinationUrl}
											onValueChange={setDestinationUrl}
										/>
										<div className="flex items-end gap-2">
											<Button
												variant="bordered"
												startContent={<TestTube className="w-4 h-4" />}
												onPress={() =>
													testConnection(destinationUrl, setDestinationStatus)
												}
												isDisabled={!destinationUrl}
											>
												Test
											</Button>
										</div>
									</div>
									{destinationStatus && (
										<p
											className={`text-sm ${
												destinationStatus === "Connected"
													? "text-green-600"
													: destinationStatus.includes("Testing")
														? "text-blue-600"
														: "text-red-600"
											}`}
										>
											{destinationStatus}
										</p>
									)}
								</CardBody>
							</Card>

							{/* Collection Selection */}
							{collections.length > 0 && (
								<Card>
									<CardHeader>
										<h3 className="text-lg font-semibold">
											Select Collections
										</h3>
										<p className="text-sm text-gray-600">
											Choose collections to migrate
										</p>
									</CardHeader>
									<CardBody>
										<CheckboxGroup
											value={selectedCollections}
											onValueChange={setSelectedCollections}
										>
											{collections.map((collection) => (
												<Checkbox key={collection.name} value={collection.name}>
													<div className="flex justify-between items-center w-full">
														<span>{collection.name}</span>
														<span className="text-sm text-gray-500">
															{collection.count.toLocaleString()} documents
														</span>
													</div>
												</Checkbox>
											))}
										</CheckboxGroup>
									</CardBody>
								</Card>
							)}
						</>
					)}

					{/* Zip Import Mode */}
					{migrationMode === "zip" && (
						<Card>
							<CardHeader>
								<div className="flex items-center gap-2">
									<FileDown className="w-5 h-5" />
									<div>
										<h3 className="text-lg font-semibold">Import from Zip</h3>
										<p className="text-sm text-gray-600">
											Upload a zip file containing exported data
										</p>
									</div>
								</div>
							</CardHeader>
							<CardBody>
								<Input
									type="file"
									accept=".zip"
									onChange={(e) => setImportFile(e.target.files?.[0] || null)}
								/>
								{importFile && (
									<p className="text-sm text-gray-600">
										Selected: {importFile.name} (
										{(importFile.size / 1024 / 1024).toFixed(2)} MB)
									</p>
								)}
							</CardBody>
						</Card>
					)}

					{/* Migration Options */}
					{(selectedCollections.length > 0 || migrationMode === "zip") && (
						<Card>
							<CardHeader>
								<h3 className="text-lg font-semibold">Migration Options</h3>
							</CardHeader>
							<CardBody>
								<RadioGroup
									value={migrationOption}
									onValueChange={setMigrationOption}
								>
									<Radio value="overwrite">
										<div>
											<p className="font-medium">Overwrite</p>
											<p className="text-sm text-gray-500">
												Replace existing documents with the same ID
											</p>
										</div>
									</Radio>
									<Radio value="add">
										<div>
											<p className="font-medium">Add Only</p>
											<p className="text-sm text-gray-500">
												Only add documents that don't exist
											</p>
										</div>
									</Radio>
									<Radio value="update">
										<div>
											<p className="font-medium">Update</p>
											<p className="text-sm text-gray-500">
												Update existing documents and add new ones
											</p>
										</div>
									</Radio>
								</RadioGroup>

								<div className="flex gap-3 mt-6">
									{migrationMode === "db" && (
										<>
											<Button
												color="primary"
												startContent={<Play className="w-4 h-4" />}
												onPress={startMigration}
												isDisabled={
													selectedCollections.length === 0 ||
													destinationStatus !== "Connected"
												}
											>
												Start Migration
											</Button>
											<Button
												variant="bordered"
												startContent={<Download className="w-4 h-4" />}
												onPress={startExport}
												isDisabled={selectedCollections.length === 0}
											>
												Export to Zip
											</Button>
										</>
									)}

									{migrationMode === "zip" && (
										<Button
											color="primary"
											startContent={<Upload className="w-4 h-4" />}
											onPress={startImport}
											isDisabled={
												!importFile || destinationStatus !== "Connected"
											}
										>
											Import from Zip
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
								<h3 className="text-lg font-semibold">Progress</h3>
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
