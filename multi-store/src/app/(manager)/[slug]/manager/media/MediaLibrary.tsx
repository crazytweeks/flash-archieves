"use client";

import {
	Button,
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	Chip,
	Dropdown,
	DropdownItem,
	DropdownMenu,
	DropdownTrigger,
	Input,
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
	Pagination,
	Select,
	SelectItem,
	Tab,
	Tabs,
	useDisclosure,
} from "@heroui/react";
import {
	Cloud,
	Database,
	Download,
	Edit,
	Filter,
	Grid,
	List,
	MoreVertical,
	RotateCw,
	Search,
	Trash2,
} from "lucide-react";
import { useCallback, useState, useTransition } from "react";
import { Toaster } from "sonner";
import { Media } from "@/components/Media";
import AdvancedMediaUpload from "@/components/manager/AdvancedMediaUpload";
import {
	deleteMediaFiles,
	getMediaCollections,
	updateMediaFile,
} from "./actions";
import ImageRotationModal from "./ImageRotationModal";
import S3ExplorerModal from "./S3ExplorerModal";
import {
	dismissToast,
	showErrorToast,
	showInfoToast,
	showLoadingToast,
	showSuccessToast,
} from "./toastUtils";
import type { MediaCollection, MediaFile, MediaFilters } from "./types";

interface MediaLibraryProps {
	initialCollections: MediaCollection[];
	initialPage: number;
}

export default function MediaLibrary({
	initialCollections,
	initialPage = 1,
}: MediaLibraryProps) {
	const [filteredCollections, setFilteredCollections] =
		useState<MediaCollection[]>(initialCollections);
	const [currentPage, setCurrentPage] = useState(initialPage);
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
	const [filters, setFilters] = useState<MediaFilters>({
		search: "",
		mimeType: "all",
		collection: "all",
	});
	const [selectedFiles, setSelectedFiles] = useState<
		Array<{ id: string; collection: string }>
	>([]);
	const [isPending, startTransition] = useTransition();

	const {
		isOpen: isEditOpen,
		onOpen: onEditOpen,
		onClose: onEditClose,
	} = useDisclosure();

	const {
		isOpen: isRotateOpen,
		onOpen: onRotateOpen,
		onClose: onRotateClose,
	} = useDisclosure();

	const [selectedFile, setSelectedFile] = useState<{
		file: MediaFile;
		collection: string;
	} | null>(null);

	const {
		isOpen: isS3ExplorerOpen,
		onOpen: onS3ExplorerOpen,
		onClose: onS3ExplorerClose,
	} = useDisclosure();

	const formatFileSize = (bytes: number): string => {
		const sizes = ["Bytes", "KB", "MB", "GB"];
		if (bytes === 0) return "0 Byte";
		const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)).toString());
		return Math.round((bytes / 1024 ** i) * 100) / 100 + " " + sizes[i];
	};

	const formatDate = (dateString: string): string => {
		return new Date(dateString).toLocaleDateString();
	};

	const getFileTypeChip = (mimeType: string) => {
		if (mimeType.startsWith("image/")) {
			return (
				<Chip size="sm" color="success">
					Image
				</Chip>
			);
		} else if (mimeType.startsWith("video/")) {
			return (
				<Chip size="sm" color="primary">
					Video
				</Chip>
			);
		} else if (mimeType === "application/pdf") {
			return (
				<Chip size="sm" color="warning">
					PDF
				</Chip>
			);
		} else {
			return (
				<Chip size="sm" color="default">
					Document
				</Chip>
			);
		}
	};

	const loadPage = useCallback(
		(page: number) => {
			startTransition(async () => {
				const loadingToast = showLoadingToast(`Loading page ${page}...`);
				try {
					const collections = await getMediaCollections(page, filters);
					setFilteredCollections(collections);
					setCurrentPage(page);
					dismissToast(loadingToast);
					if (collections.length === 0) {
						showInfoToast("No media files found for the current page");
					}
				} catch (error) {
					console.error("Error loading page:", error);
					dismissToast(loadingToast);
					showErrorToast(`Failed to load page ${page}. Please try again.`);
				}
			});
		},
		[filters],
	);

	const applyFilters = useCallback((newFilters: MediaFilters) => {
		setFilters(newFilters);
		startTransition(async () => {
			const loadingToast = showLoadingToast("Applying filters...");
			try {
				const collections = await getMediaCollections(1, newFilters);
				setFilteredCollections(collections);
				setCurrentPage(1);
				dismissToast(loadingToast);
				const totalFiles = collections.reduce(
					(sum, collection) => sum + collection.totalDocs,
					0,
				);
				if (totalFiles === 0) {
					showInfoToast("No files match your current filters");
				} else {
					showSuccessToast(
						`Found ${totalFiles} file${totalFiles > 1 ? "s" : ""}`,
					);
				}
			} catch (error) {
				console.error("Error applying filters:", error);
				dismissToast(loadingToast);
				showErrorToast("Failed to apply filters. Please try again.");
			}
		});
	}, []);

	const handleSearch = useCallback(
		(query: string) => {
			const newFilters = { ...filters, search: query };
			applyFilters(newFilters);
		},
		[filters, applyFilters],
	);

	const handleFilterChange = useCallback(
		(type: string) => {
			const newFilters = { ...filters, mimeType: type };
			applyFilters(newFilters);
		},
		[filters, applyFilters],
	);

	const handleCollectionChange = useCallback(
		(collection: string) => {
			const newFilters = { ...filters, collection };
			applyFilters(newFilters);
		},
		[filters, applyFilters],
	);

	const handleFileSelect = (fileId: string, collection: string) => {
		setSelectedFiles((prev) => {
			const existingIndex = prev.findIndex(
				(f) => f.id === fileId && f.collection === collection,
			);
			if (existingIndex >= 0) {
				return prev.filter((_, index) => index !== existingIndex);
			} else {
				return [...prev, { id: fileId, collection }];
			}
		});
	};

	const handleEditFile = (file: MediaFile, collection: string) => {
		setSelectedFile({ file, collection });
		onEditOpen();
	};

	const handleRotateFile = (file: MediaFile, collection: string) => {
		setSelectedFile({ file, collection });
		onRotateOpen();
	};

	const handleDeleteSelected = async () => {
		if (selectedFiles.length === 0) return;

		const loadingToast = showLoadingToast(
			`Deleting ${selectedFiles.length} file${selectedFiles.length > 1 ? "s" : ""}...`,
		);

		startTransition(async () => {
			try {
				// Group by collection
				const filesByCollection = selectedFiles.reduce(
					(acc, { id, collection }) => {
						if (!acc[collection]) acc[collection] = [];
						acc[collection].push(id);
						return acc;
					},
					{} as Record<string, string[]>,
				);

				// Delete from each collection
				for (const [collection, ids] of Object.entries(filesByCollection)) {
					await deleteMediaFiles(ids, collection as "media" | "logo_icons");
				}

				// Reload current page
				loadPage(currentPage);
				setSelectedFiles([]);
				dismissToast(loadingToast);
				showSuccessToast(
					`Successfully deleted ${selectedFiles.length} file${selectedFiles.length > 1 ? "s" : ""}`,
				);
			} catch (error) {
				console.error("Error deleting files:", error);
				dismissToast(loadingToast);
				showErrorToast("Failed to delete files. Please try again.");
			}
		});
	};

	const saveFileChanges = async (data: {
		filename?: string;
		alt?: string;
		description?: string;
	}) => {
		if (!selectedFile) return;

		const loadingToast = showLoadingToast("Saving changes...");

		startTransition(async () => {
			try {
				await updateMediaFile(
					selectedFile.file.id,
					selectedFile.collection as "media" | "logo_icons",
					data,
				);
				loadPage(currentPage);
				onEditClose();
				dismissToast(loadingToast);
				showSuccessToast("File details updated successfully");
			} catch (error) {
				console.error("Error updating file:", error);
				dismissToast(loadingToast);
				showErrorToast("Failed to update file details. Please try again.");
			}
		});
	};

	const handleDownloadFile = (file: MediaFile, collection: string) => {
		const link = document.createElement("a");
		link.href = file.url || "";
		link.download = file.filename || "download";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	// Get all files from all collections for display
	const allFiles = filteredCollections.flatMap((collection) =>
		collection.docs.map((doc) => ({ ...doc, collection: collection.slug })),
	);

	// Calculate pagination info
	const totalDocs = filteredCollections.reduce(
		(sum, collection) => sum + collection.totalDocs,
		0,
	);
	const totalPages = Math.ceil(totalDocs / 12); // Assuming 12 items per page

	return (
		<div className="p-6 max-w-7xl mx-auto">
			<Toaster position="top-right" />
			<div className="flex justify-between items-center mb-6">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
					<p className="text-gray-600 mt-1">
						Manage your media files, images, and documents
					</p>
				</div>
				<Button
					color="primary"
					variant="flat"
					startContent={<Database className="w-4 h-4" />}
					onPress={onS3ExplorerOpen}
				>
					S3 Explorer
				</Button>
			</div>

			<Tabs aria-label="Media management options" className="w-full">
				<Tab key="library" title="Library" className="w-full">
					<div className="space-y-6">
						{/* Search and Filter Bar */}
						<div className="flex flex-col sm:flex-row gap-4 mb-6">
							<div className="flex-1">
								<Input
									placeholder="Search files..."
									value={filters.search}
									onValueChange={handleSearch}
									startContent={<Search className="w-4 h-4 text-gray-400" />}
									classNames={{
										input: "text-sm",
										inputWrapper: "h-10",
									}}
								/>
							</div>

							<div className="flex gap-3">
								<Select
									placeholder="Collection"
									selectedKeys={[filters.collection]}
									onSelectionChange={(keys) =>
										handleCollectionChange(Array.from(keys)[0] as string)
									}
									className="w-40"
									size="sm"
								>
									<SelectItem key="all">All Collections</SelectItem>
									<SelectItem key="media">Media Files</SelectItem>
									<SelectItem key="logo_icons">Logo Icons</SelectItem>
								</Select>

								<Select
									placeholder="Filter by type"
									selectedKeys={[filters.mimeType]}
									onSelectionChange={(keys) =>
										handleFilterChange(Array.from(keys)[0] as string)
									}
									className="w-40"
									size="sm"
									startContent={<Filter className="w-4 h-4" />}
								>
									<SelectItem key="all">All Files</SelectItem>
									<SelectItem key="image">Images</SelectItem>
									<SelectItem key="video">Videos</SelectItem>
									<SelectItem key="application">Documents</SelectItem>
								</Select>

								<Button
									variant="bordered"
									size="sm"
									isIconOnly
									onPress={() =>
										setViewMode(viewMode === "grid" ? "list" : "grid")
									}
								>
									{viewMode === "grid" ? (
										<List className="w-4 h-4" />
									) : (
										<Grid className="w-4 h-4" />
									)}
								</Button>
							</div>
						</div>
						{/* Bulk Actions */}
						{selectedFiles.length > 0 && (
							<div className="flex items-center gap-3 mb-4 p-3 bg-blue-50 rounded-lg">
								<span className="text-sm font-medium">
									{selectedFiles.length} file
									{selectedFiles.length > 1 ? "s" : ""} selected
								</span>
								<Button
									size="sm"
									color="danger"
									variant="flat"
									startContent={<Trash2 className="w-4 h-4" />}
									onPress={handleDeleteSelected}
									isLoading={isPending}
								>
									Delete Selected
								</Button>
								<Button
									size="sm"
									variant="flat"
									startContent={<Download className="w-4 h-4" />}
								>
									Download Selected
								</Button>
							</div>
						)}
						{/* Media Grid/List View */}
						{viewMode === "grid" ? (
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
								{allFiles.map((file) => (
									<Card
										key={`${file.collection}-${file.id}`}
										className={`cursor-pointer transition-all hover:shadow-md ${
											selectedFiles.some(
												(f) =>
													f.id === file.id && f.collection === file.collection,
											)
												? "ring-2 ring-blue-500"
												: ""
										}`}
										isPressable
										onPress={() => handleFileSelect(file.id, file.collection)}
									>
										<CardHeader className="p-0">
											{file.mimeType?.startsWith("image/") ? (
												<Media
													imgClassName="w-full h-48 object-cover"
													resource={file}
												/>
											) : (
												<div className="w-full h-48 bg-gray-100 flex items-center justify-center">
													<Cloud className="w-12 h-12 text-gray-400" />
												</div>
											)}
										</CardHeader>
										<CardBody className="p-3">
											<div className="flex items-start justify-between">
												<div className="min-w-0 flex-1">
													<h3
														className="text-sm font-medium truncate"
														title={file.filename || ""}
													>
														{file.filename}
													</h3>
													<p className="text-xs text-gray-500 mt-1">
														{formatFileSize(file.filesize || 0)}
													</p>
													{file.width && file.height && (
														<p className="text-xs text-gray-500">
															{file.width} × {file.height}
														</p>
													)}
												</div>
												<Dropdown>
													<DropdownTrigger>
														<Button
															variant="light"
															size="sm"
															isIconOnly
															className="min-w-0"
														>
															<MoreVertical className="w-4 h-4" />
														</Button>
													</DropdownTrigger>
													<DropdownMenu>
														<DropdownItem
															key="edit"
															startContent={<Edit className="w-4 h-4" />}
															onPress={() =>
																handleEditFile(file, file.collection)
															}
														>
															Edit
														</DropdownItem>
														{file.mimeType?.startsWith("image/") ? (
															<DropdownItem
																key="rotate"
																onPress={() =>
																	handleRotateFile(file, file.collection)
																}
																startContent={<RotateCw className="w-4 h-4" />}
															>
																Rotate
															</DropdownItem>
														) : null}
														<DropdownItem
															key="download"
															onPress={() =>
																handleDownloadFile(file, file.collection)
															}
															startContent={<Download className="w-4 h-4" />}
														>
															Download
														</DropdownItem>
														<DropdownItem
															key="delete"
															className="text-danger"
															color="danger"
															startContent={<Trash2 className="w-4 h-4" />}
														>
															Delete
														</DropdownItem>
													</DropdownMenu>
												</Dropdown>
											</div>
										</CardBody>
										<CardFooter className="p-3 pt-0">
											<div className="flex justify-between items-center w-full">
												{getFileTypeChip(file.mimeType || "")}
												<span className="text-xs text-gray-500">
													{formatDate(file.createdAt)}
												</span>
											</div>
										</CardFooter>
									</Card>
								))}
							</div>
						) : (
							<div className="space-y-2">
								{allFiles.map((file) => (
									<Card
										key={`${file.collection}-${file.id}`}
										className={`cursor-pointer transition-all hover:shadow-sm ${
											selectedFiles.some(
												(f) =>
													f.id === file.id && f.collection === file.collection,
											)
												? "ring-2 ring-blue-500"
												: ""
										}`}
										isPressable
										onPress={() => handleFileSelect(file.id, file.collection)}
									>
										<CardBody className="p-4">
											<div className="flex items-center gap-4">
												{file.mimeType?.startsWith("image/") ? (
													<Media
														resource={file}
														imgClassName="w-12 h-12 object-cover rounded"
													/>
												) : (
													<div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
														<Cloud className="w-6 h-6 text-gray-400" />
													</div>
												)}

												<div className="flex-1 min-w-0">
													<h3 className="font-medium truncate">
														{file.filename}
													</h3>
													<div className="flex items-center gap-4 mt-1">
														{getFileTypeChip(file.mimeType || "")}
														<span className="text-sm text-gray-500">
															{formatFileSize(file.filesize || 0)}
														</span>
														{file.width && file.height && (
															<span className="text-sm text-gray-500">
																{file.width} × {file.height}
															</span>
														)}
														<span className="text-sm text-gray-500">
															{formatDate(file.createdAt)}
														</span>
													</div>
												</div>

												<Dropdown>
													<DropdownTrigger>
														<Button variant="light" size="sm" isIconOnly>
															<MoreVertical className="w-4 h-4" />
														</Button>
													</DropdownTrigger>
													<DropdownMenu>
														<DropdownItem
															key="edit"
															startContent={<Edit className="w-4 h-4" />}
															onPress={() =>
																handleEditFile(file, file.collection)
															}
														>
															Edit
														</DropdownItem>
														{file.mimeType?.startsWith("image/") ? (
															<DropdownItem
																key="rotate"
																startContent={<RotateCw className="w-4 h-4" />}
															>
																Rotate
															</DropdownItem>
														) : null}
														<DropdownItem
															key="download"
															startContent={<Download className="w-4 h-4" />}
														>
															Download
														</DropdownItem>
														<DropdownItem
															key="delete"
															className="text-danger"
															color="danger"
															startContent={<Trash2 className="w-4 h-4" />}
														>
															Delete
														</DropdownItem>
													</DropdownMenu>
												</Dropdown>
											</div>
										</CardBody>
									</Card>
								))}
							</div>
						)}
						{/* Pagination */}
						{totalPages > 1 && (
							<div className="flex justify-center mt-6">
								<Pagination
									page={currentPage}
									total={totalPages}
									onChange={loadPage}
									showControls
									showShadow
									isDisabled={isPending}
								/>
							</div>
						)}
						{/* Edit File Modal */}
						<Modal isOpen={isEditOpen} onClose={onEditClose} size="2xl">
							<ModalContent>
								<ModalHeader>Edit File Details</ModalHeader>
								<ModalBody>
									{selectedFile && (
										<EditFileForm
											file={selectedFile.file}
											onSave={saveFileChanges}
											formatFileSize={formatFileSize}
											formatDate={formatDate}
										/>
									)}
								</ModalBody>
							</ModalContent>
						</Modal>
						{/* Image Rotation Modal */}
						<ImageRotationModal
							isOpen={isRotateOpen}
							onClose={onRotateClose}
							file={selectedFile?.file || null}
							collection={selectedFile?.collection || ""}
							onRotationComplete={() => loadPage(currentPage)}
						/>{" "}
						{/* Empty State */}
						{allFiles.length === 0 && !isPending && (
							<div className="text-center py-12">
								<Cloud className="w-16 h-16 text-gray-300 mx-auto mb-4" />
								<h3 className="text-lg font-medium text-gray-900 mb-2">
									No media files found
								</h3>
								<p className="text-gray-500 mb-6">
									{filters.search || filters.mimeType !== "all"
										? "Try adjusting your search or filter criteria"
										: "Get started by uploading your first media file"}
								</p>
							</div>
						)}
					</div>
				</Tab>

				<Tab key="upload" title="Upload Files" className="w-full">
					<AdvancedMediaUpload />
				</Tab>
			</Tabs>

			{/* S3 Explorer Modal */}
			<S3ExplorerModal isOpen={isS3ExplorerOpen} onClose={onS3ExplorerClose} />
		</div>
	);
}

interface EditFileFormProps {
	file: MediaFile;
	onSave: (data: {
		filename?: string;
		alt?: string;
		description?: string;
	}) => void;
	formatFileSize: (bytes: number) => string;
	formatDate: (dateString: string) => string;
}

function EditFileForm({
	file,
	onSave,
	formatFileSize,
	formatDate,
}: EditFileFormProps) {
	const [formData, setFormData] = useState({
		filename: file.filename || "",
		alt: file.alt || "",
		description: ("caption" in file ? file.caption : "") || "",
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		onSave(formData);
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-4">
			<div>
				<Input
					label="Filename"
					value={formData.filename}
					onValueChange={(value) =>
						setFormData({ ...formData, filename: value })
					}
					placeholder="Enter filename"
				/>
			</div>

			<div>
				<Input
					label="Alt Text"
					value={formData.alt}
					onValueChange={(value) => setFormData({ ...formData, alt: value })}
					placeholder="Enter alt text for accessibility"
				/>
			</div>

			<div>
				<Input
					label="Description"
					value={formData.description}
					onValueChange={(value) =>
						setFormData({ ...formData, description: value })
					}
					placeholder="Enter description"
				/>
			</div>

			{file.mimeType?.startsWith("image/") && file.width && file.height && (
				<div className="flex gap-4">
					<div className="flex-1">
						<Input
							label="Width"
							value={file.width.toString()}
							placeholder="Width in pixels"
							type="number"
							isReadOnly
						/>
					</div>
					<div className="flex-1">
						<Input
							label="Height"
							value={file.height.toString()}
							placeholder="Height in pixels"
							type="number"
							isReadOnly
						/>
					</div>
				</div>
			)}

			<div className="bg-gray-50 p-4 rounded-lg">
				<h4 className="font-medium mb-2">File Information</h4>
				<div className="space-y-1 text-sm text-gray-600">
					<p>
						<strong>Size:</strong> {formatFileSize(file.filesize || 0)}
					</p>
					<p>
						<strong>Type:</strong> {file.mimeType}
					</p>
					<p>
						<strong>Created:</strong> {formatDate(file.createdAt)}
					</p>
					<p>
						<strong>Updated:</strong> {formatDate(file.updatedAt)}
					</p>
				</div>
			</div>

			<ModalFooter>
				<Button variant="light" type="button">
					Cancel
				</Button>
				<Button color="primary" type="submit">
					Save Changes
				</Button>
			</ModalFooter>
		</form>
	);
}
