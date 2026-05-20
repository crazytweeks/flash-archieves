"use client";

import { Button } from "@heroui/button";
import { DatePicker } from "@heroui/date-picker";
import { Input, Textarea } from "@heroui/input";
import {
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
} from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import { type CalendarDate, parseDate } from "@internationalized/date";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

interface Project {
	id: string;
	name: string;
	description: string;
	status: string;
	priority: string;
	assignedUsers: string[];
	dueDate: string;
	progress: number;
	budget?: number;
	client?: string;
	startDate?: string;
	tags?: string[];
	isActive?: boolean | null;
}

interface EditProjectModalProps {
	isOpen: boolean;
	onClose: () => void;
	project: Project | null;
}

const projectStatuses = [
	{ key: "planning", label: "Planning" },
	{ key: "in-progress", label: "In Progress" },
	{ key: "on-hold", label: "On Hold" },
	{ key: "completed", label: "Completed" },
	{ key: "cancelled", label: "Cancelled" },
];

const priorities = [
	{ key: "low", label: "Low" },
	{ key: "medium", label: "Medium" },
	{ key: "high", label: "High" },
	{ key: "urgent", label: "Urgent" },
];

export default function EditProjectModal({
	isOpen,
	onClose,
	project,
}: EditProjectModalProps) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);

	const [formData, setFormData] = useState<Project>({
		id: project?.id || "",
		name: project?.name || "",
		description: project?.description || "",
		status: project?.status || "planning",
		priority: project?.priority || "medium",
		assignedUsers: project?.assignedUsers || [],
		dueDate: project?.dueDate || "",
		progress: project?.progress || 0,
		budget: project?.budget || 0,
		client: project?.client || "",
		startDate: project?.startDate || "",
		tags: project?.tags || [],
		isActive: project?.isActive ?? true,
	});

	// Convert string dates to CalendarDate
	const getCalendarDate = useCallback(
		(dateString: string): CalendarDate | null => {
			if (!dateString) return null;
			try {
				return parseDate(dateString);
			} catch {
				return null;
			}
		},
		[],
	);

	const [startDate, setStartDate] = useState<CalendarDate | null>(
		getCalendarDate(formData.startDate ?? ""),
	);
	const [dueDate, setDueDate] = useState<CalendarDate | null>(
		getCalendarDate(formData.dueDate ?? ""),
	);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		try {
			const projectData = {
				...formData,
				startDate: startDate?.toString() || "",
				dueDate: dueDate?.toString() || "",
			};

			const endpoint = `/api/projects/${project?.id}`;

			const response = await fetch(endpoint, {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(projectData),
			});

			if (!response.ok) {
				throw new Error("Failed to update project");
			}

			addToast({
				title: "Project Updated",
				description: "Project has been updated successfully.",
				color: "success",
			});

			router.refresh();
			onClose();
		} catch (error) {
			console.error("Error updating project:", error);
			addToast({
				title: "Error",
				description: "Failed to update project. Please try again.",
				color: "danger",
			});
		} finally {
			setIsLoading(false);
		}
	};

	const handleInputChange = (
		field: keyof Project,
		value: string | number | boolean | string[],
	) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	const handleTagChange = (tagString: string) => {
		const tags = tagString
			.split(",")
			.map((tag) => tag.trim())
			.filter((tag) => tag);
		handleInputChange("tags", tags);
	};

	if (!project) return null;

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="5xl" scrollBehavior="inside">
			<ModalContent>
				<form onSubmit={handleSubmit}>
					<ModalHeader>
						<h3 className="text-xl font-semibold">Edit Project</h3>
					</ModalHeader>
					<ModalBody>
						<div className="space-y-6">
							{/* Basic Information */}
							<div className="space-y-4">
								<h4 className="text-lg font-medium text-foreground">
									Basic Information
								</h4>

								<div className="grid grid-cols-1 gap-4">
									<Input
										label="Project Name"
										value={formData.name}
										onChange={(e) => handleInputChange("name", e.target.value)}
										isRequired
									/>
									<Input
										label="Client"
										value={formData.client}
										onChange={(e) =>
											handleInputChange("client", e.target.value)
										}
									/>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Select
										label="Status"
										selectedKeys={formData.status ? [formData.status] : []}
										onSelectionChange={(keys) =>
											handleInputChange("status", Array.from(keys)[0] as string)
										}
										isRequired
									>
										{projectStatuses.map((status) => (
											<SelectItem key={status.key}>{status.label}</SelectItem>
										))}
									</Select>

									<Select
										label="Priority"
										selectedKeys={formData.priority ? [formData.priority] : []}
										onSelectionChange={(keys) =>
											handleInputChange(
												"priority",
												Array.from(keys)[0] as string,
											)
										}
										isRequired
									>
										{priorities.map((priority) => (
											<SelectItem key={priority.key}>
												{priority.label}
											</SelectItem>
										))}
									</Select>
								</div>

								<Textarea
									label="Description"
									value={formData.description}
									onChange={(e) =>
										handleInputChange("description", e.target.value)
									}
									minRows={3}
								/>
							</div>

							{/* Project Timeline */}
							<div className="space-y-4">
								<h4 className="text-lg font-medium text-foreground">
									Timeline & Budget
								</h4>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<DatePicker
										label="Start Date"
										value={startDate}
										onChange={setStartDate}
									/>
									<DatePicker
										label="Due Date"
										value={dueDate}
										onChange={setDueDate}
									/>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Input
										type="number"
										step="0.01"
										label="Budget ($)"
										value={formData.budget?.toString() || ""}
										onChange={(e) =>
											handleInputChange(
												"budget",
												parseFloat(e.target.value) || 0,
											)
										}
									/>
									<Input
										type="number"
										min="0"
										max="100"
										label="Progress (%)"
										value={formData.progress.toString()}
										onChange={(e) =>
											handleInputChange(
												"progress",
												parseInt(e.target.value) || 0,
											)
										}
									/>
								</div>
							</div>

							{/* Team & Tags */}
							<div className="space-y-4">
								<h4 className="text-lg font-medium text-foreground">
									Team & Tags
								</h4>

								<Textarea
									label="Assigned Users (one per line)"
									value={formData.assignedUsers.join("\n")}
									onChange={(e) => {
										const users = e.target.value
											.split("\n")
											.map((u) => u.trim())
											.filter((u) => u);
										handleInputChange("assignedUsers", users);
									}}
									minRows={3}
									description="Enter each team member on a new line"
								/>

								<Input
									label="Tags (comma-separated)"
									value={formData.tags?.join(", ") || ""}
									onChange={(e) => handleTagChange(e.target.value)}
									description="Enter tags separated by commas"
								/>
							</div>

							{/* Settings */}
							<div className="space-y-4">
								<h4 className="text-lg font-medium text-foreground">
									Settings
								</h4>
								<Switch
									isSelected={Boolean(formData.isActive)}
									onValueChange={(value) =>
										handleInputChange("isActive", value)
									}
								>
									Active Project
								</Switch>
							</div>
						</div>
					</ModalBody>
					<ModalFooter>
						<Button color="danger" variant="light" onPress={onClose}>
							Cancel
						</Button>
						<Button color="primary" type="submit" isLoading={isLoading}>
							Update Project
						</Button>
					</ModalFooter>
				</form>
			</ModalContent>
		</Modal>
	);
}
