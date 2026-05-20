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
	Spinner,
	Table,
	TableBody,
	TableCell,
	TableColumn,
	TableHeader,
	TableRow,
} from "@heroui/react";
import { Cloud, Database, FileText, RefreshCw, Search } from "lucide-react";
import { useState, useTransition } from "react";
import { Toaster } from "sonner";
import { listS3Objects } from "./actions";
import {
	dismissToast,
	showErrorToast,
	showLoadingToast,
	showSuccessToast,
} from "./toastUtils";
import type { S3Object } from "./types";

interface S3ExplorerModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export default function S3ExplorerModal({
	isOpen,
	onClose,
}: S3ExplorerModalProps) {
	const [objects, setObjects] = useState<S3Object[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [prefix, setPrefix] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isPending, startTransition] = useTransition();

	const loadS3Objects = async (searchPrefix?: string) => {
		setIsLoading(true);
		setError(null);

		const loadingToast = showLoadingToast("Loading S3 objects...");

		startTransition(async () => {
			try {
				// Use server-side S3 config instead of hardcoded credentials
				const result = await listS3Objects(
					"use-server-config", // Signal to use server-side config
					searchPrefix || undefined,
				);

				if (result.error) {
					setError(result.error);
					showErrorToast(`S3 Error: ${result.error}`);
				} else {
					setObjects(result.objects);
					showSuccessToast(`Found ${result.objects.length} objects`);
				}
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Unknown error";
				setError(errorMessage);
				showErrorToast(`Failed to load S3 objects: ${errorMessage}`);
			} finally {
				setIsLoading(false);
				dismissToast(loadingToast);
			}
		});
	};

	const handleSearch = () => {
		loadS3Objects(prefix);
	};

	const formatFileSize = (bytes: number): string => {
		if (bytes === 0) return "0 B";
		const k = 1024;
		const sizes = ["B", "KB", "MB", "GB"];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return `${parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
	};

	const formatDate = (dateString: string): string => {
		return new Date(dateString).toLocaleString();
	};

	const getFileTypeChip = (filename: string) => {
		const extension = filename.split(".").pop()?.toLowerCase() || "";
		const imageTypes = ["jpg", "jpeg", "png", "webp", "gif", "svg"];
		const videoTypes = ["mp4", "webm", "ogg", "avi"];
		const docTypes = ["pdf", "doc", "docx", "txt"];

		if (imageTypes.includes(extension)) {
			return (
				<Chip color="success" variant="flat" size="sm">
					Image
				</Chip>
			);
		}
		if (videoTypes.includes(extension)) {
			return (
				<Chip color="primary" variant="flat" size="sm">
					Video
				</Chip>
			);
		}
		if (docTypes.includes(extension)) {
			return (
				<Chip color="warning" variant="flat" size="sm">
					Document
				</Chip>
			);
		}
		return (
			<Chip color="default" variant="flat" size="sm">
				File
			</Chip>
		);
	};

	return (
		<>
			<Toaster position="top-right" />
			<Modal
				isOpen={isOpen}
				onClose={onClose}
				size="5xl"
				scrollBehavior="inside"
				classNames={{
					base: "max-h-[90vh]",
					body: "p-0",
				}}
			>
				<ModalContent>
					<ModalHeader className="flex items-center gap-3 px-6 py-4 border-b">
						<Database className="w-5 h-5 text-primary" />
						<div>
							<h2 className="text-xl font-semibold">S3 Object Explorer</h2>
							<p className="text-sm text-gray-600 mt-1">
								Browse and manage files in your S3 bucket
							</p>
						</div>
					</ModalHeader>

					<ModalBody className="p-6">
						{/* Search Controls */}
						<Card className="mb-4">
							<CardHeader className="pb-3">
								<div className="flex items-center gap-2">
									<Cloud className="w-4 h-4" />
									<span className="font-medium">S3 Bucket Explorer</span>
								</div>
							</CardHeader>
							<CardBody className="pt-0">
								<div className="flex gap-3 items-end">
									<Input
										label="Search Prefix"
										placeholder="Enter prefix to filter objects..."
										value={prefix}
										onValueChange={setPrefix}
										startContent={<Search className="w-4 h-4 text-gray-400" />}
										className="flex-1"
									/>
									<Button
										color="primary"
										onPress={handleSearch}
										isLoading={isLoading}
										startContent={
											!isLoading && <RefreshCw className="w-4 h-4" />
										}
									>
										{isLoading ? "Loading..." : "Load Objects"}
									</Button>
								</div>

								{error && (
									<div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
										<p className="text-red-700 text-sm">{error}</p>
									</div>
								)}
							</CardBody>
						</Card>

						{/* Results Table */}
						<Card>
							<CardBody className="p-0">
								{isLoading || isPending ? (
									<div className="flex items-center justify-center py-12">
										<Spinner size="lg" />
										<span className="ml-3">Loading S3 objects...</span>
									</div>
								) : objects.length === 0 ? (
									<div className="flex flex-col items-center justify-center py-12 text-gray-500">
										<FileText className="w-12 h-12 mb-3 opacity-50" />
										<p className="text-lg font-medium">No objects found</p>
										<p className="text-sm">
											{prefix
												? `No objects match prefix "${prefix}"`
												: "Click 'Load Objects' to explore the bucket"}
										</p>
									</div>
								) : (
									<Table aria-label="S3 Objects" className="min-h-[400px]">
										<TableHeader>
											<TableColumn>OBJECT KEY</TableColumn>
											<TableColumn>TYPE</TableColumn>
											<TableColumn>SIZE</TableColumn>
											<TableColumn>STORAGE CLASS</TableColumn>
											<TableColumn>LAST MODIFIED</TableColumn>
										</TableHeader>
										<TableBody>
											{objects.map((object, index) => (
												<TableRow key={`${object.key}-${index}`}>
													<TableCell>
														<div className="flex flex-col">
															<span className="font-mono text-sm">
																{object.key}
															</span>
															{object.key.length > 50 && (
																<span className="text-xs text-gray-500 mt-1">
																	...{object.key.slice(-30)}
																</span>
															)}
														</div>
													</TableCell>
													<TableCell>{getFileTypeChip(object.key)}</TableCell>
													<TableCell>
														<span className="text-sm">
															{formatFileSize(object.size)}
														</span>
													</TableCell>
													<TableCell>
														<Chip size="sm" variant="flat">
															{object.storageClass}
														</Chip>
													</TableCell>
													<TableCell>
														<span className="text-sm text-gray-600">
															{formatDate(object.lastModified)}
														</span>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								)}
							</CardBody>
						</Card>

						{objects.length > 0 && (
							<div className="mt-4 text-sm text-gray-600 text-center">
								Showing {objects.length} object{objects.length !== 1 ? "s" : ""}
								{prefix && ` with prefix "${prefix}"`}
							</div>
						)}
					</ModalBody>

					<ModalFooter className="border-t px-6 py-4">
						<Button variant="light" onPress={onClose}>
							Close
						</Button>
						<Button
							color="primary"
							onPress={() => loadS3Objects()}
							isLoading={isLoading}
							startContent={!isLoading && <RefreshCw className="w-4 h-4" />}
						>
							Refresh All
						</Button>
					</ModalFooter>
				</ModalContent>
			</Modal>
		</>
	);
}
