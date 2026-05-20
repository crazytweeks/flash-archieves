"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Input } from "@heroui/input";
import { useDisclosure } from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import {
	Calendar,
	Filter,
	FolderOpen,
	Plus,
	Search,
	Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import EditProjectModal from "@/components/modals/EditProjectModal";

// export const metadata: Metadata = {
// 	title: "Projects - Manager",
// 	description: "Manage projects and assignments",
// };

interface Project {
	id: string;
	name: string;
	status: string;
	priority: string;
	assignedUsers: string[];
	dueDate: string;
	progress: number;
	description: string;
	isActive?: boolean;
}

export default function ProjectsPage() {
	const { isOpen, onOpen, onClose } = useDisclosure();
	const [selectedProject, setSelectedProject] = useState<Project | null>(null);

	const handleEditProject = (project: Project) => {
		setSelectedProject(project);
		onOpen();
	};
	// TODO: Implement Projects collection in Payload
	// const payload = await getPayload();

	// Mock projects data - replace with actual Payload collection when available
	const projects = [
		{
			id: "1",
			name: "Website Redesign - TechCorp",
			status: "in-progress",
			priority: "high",
			assignedUsers: ["John Doe", "Jane Smith"],
			dueDate: "2024-02-15",
			progress: 65,
			description: "Complete website redesign with modern UI/UX",
		},
		{
			id: "2",
			name: "Mobile App Development",
			status: "planning",
			priority: "medium",
			assignedUsers: ["Mike Johnson"],
			dueDate: "2024-03-01",
			progress: 20,
			description: "iOS and Android app development project",
		},
		{
			id: "3",
			name: "SEO Optimization Campaign",
			status: "completed",
			priority: "low",
			assignedUsers: ["Sarah Wilson"],
			dueDate: "2024-01-30",
			progress: 100,
			description: "Complete SEO audit and optimization",
		},
	];

	const getStatusColor = (status: string) => {
		switch (status) {
			case "planning":
				return "default";
			case "in-progress":
				return "primary";
			case "completed":
				return "success";
			case "on-hold":
				return "warning";
			case "cancelled":
				return "danger";
			default:
				return "default";
		}
	};

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "high":
				return "danger";
			case "medium":
				return "warning";
			case "low":
				return "success";
			default:
				return "default";
		}
	};

	return (
		<div
			className="p-6 max-w-7xl mx-auto"
			style={{ viewTransitionName: "projects-page" }}
		>
			{/* Header */}
			<div className="flex items-center justify-between mb-8">
				<div>
					<h1 className="text-3xl font-bold text-foreground">Projects</h1>
					<p className="text-default-500 mt-1">
						Manage and track project progress
					</p>
				</div>
				<Button
					as={Link}
					href="/projects/new"
					color="primary"
					startContent={<Plus className="h-4 w-4" />}
				>
					New Project
				</Button>
			</div>

			{/* Filters */}
			<Card className="mb-6">
				<CardBody className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search projects..."
								startContent={<Search className="h-4 w-4 text-default-400" />}
								classNames={{
									inputWrapper: "bg-default-100",
								}}
							/>
						</div>
						<div className="flex gap-4">
							<Select
								placeholder="Status"
								className="w-48"
								startContent={<Filter className="h-4 w-4" />}
							>
								<SelectItem key="all">All Status</SelectItem>
								<SelectItem key="planning">Planning</SelectItem>
								<SelectItem key="in-progress">In Progress</SelectItem>
								<SelectItem key="completed">Completed</SelectItem>
								<SelectItem key="on-hold">On Hold</SelectItem>
								<SelectItem key="cancelled">Cancelled</SelectItem>
							</Select>
							<Select placeholder="Priority" className="w-48">
								<SelectItem key="all">All Priorities</SelectItem>
								<SelectItem key="high">High</SelectItem>
								<SelectItem key="medium">Medium</SelectItem>
								<SelectItem key="low">Low</SelectItem>
							</Select>
						</div>
					</div>
				</CardBody>
			</Card>

			{/* Projects Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{projects.map((project) => (
					<Card key={project.id} className="h-full">
						<CardHeader className="pb-3">
							<div className="flex items-start justify-between">
								<div className="flex-1">
									<h3 className="font-semibold text-foreground line-clamp-2">
										{project.name}
									</h3>
									<p className="text-sm text-default-500 mt-1 line-clamp-2">
										{project.description}
									</p>
								</div>
								<Chip
									size="sm"
									color={getPriorityColor(project.priority)}
									variant="flat"
								>
									{project.priority}
								</Chip>
							</div>
						</CardHeader>
						<CardBody className="pt-0">
							<div className="space-y-4">
								{/* Status and Progress */}
								<div className="space-y-2">
									<div className="flex items-center justify-between">
										<Chip
											size="sm"
											color={getStatusColor(project.status)}
											variant="flat"
										>
											{project.status}
										</Chip>
										<span className="text-sm text-default-500">
											{project.progress}%
										</span>
									</div>
									<div className="w-full bg-default-200 rounded-full h-2">
										<div
											className={`h-2 rounded-full bg-${getStatusColor(project.status)}`}
											style={{ width: `${project.progress}%` }}
										/>
									</div>
								</div>

								{/* Due Date */}
								<div className="flex items-center gap-2 text-sm text-default-500">
									<Calendar className="h-4 w-4" />
									<span>
										Due: {new Date(project.dueDate).toLocaleDateString()}
									</span>
								</div>

								{/* Assigned Users */}
								<div className="flex items-center gap-2">
									<Users className="h-4 w-4 text-default-500" />
									<div className="flex flex-wrap gap-1">
										{project.assignedUsers.map((user) => (
											<Chip
												key={user}
												size="sm"
												variant="flat"
												color="secondary"
											>
												{user}
											</Chip>
										))}
									</div>
								</div>

								{/* Actions */}
								<div className="flex gap-2 pt-2">
									<Button
										as={Link}
										href={`/projects/${project.id}`}
										variant="flat"
										color="primary"
										size="sm"
										fullWidth
									>
										View Details
									</Button>
									<Button
										variant="light"
										size="sm"
										fullWidth
										onPress={() => handleEditProject(project)}
									>
										Edit
									</Button>
								</div>
							</div>
						</CardBody>
					</Card>
				))}
			</div>

			{/* Empty State */}
			{projects.length === 0 && (
				<Card>
					<CardBody className="text-center py-12">
						<FolderOpen className="h-16 w-16 mx-auto mb-4 opacity-50" />
						<h3 className="text-lg font-semibold text-foreground mb-2">
							No Projects Found
						</h3>
						<p className="text-default-500 mb-6">
							Get started by creating your first project
						</p>
						<Button
							as={Link}
							href="/projects/new"
							color="primary"
							startContent={<Plus className="h-4 w-4" />}
						>
							Create Project
						</Button>
					</CardBody>
				</Card>
			)}

			{/* Edit Project Modal */}
			{selectedProject && (
				<EditProjectModal
					isOpen={isOpen}
					onClose={onClose}
					project={selectedProject}
				/>
			)}
		</div>
	);
}
