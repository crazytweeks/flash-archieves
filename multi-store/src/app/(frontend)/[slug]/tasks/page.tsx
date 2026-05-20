import type { TaskStatus } from "@/collections/Tasks/queryTasks";
import { TasksList } from "@/collections/Tasks/TasksList";
import { getCachedGlobal } from "@/utils/getGlobals";

type TasksBlock = {
	blockType?: "tasks-list";
	project?: string | { id: string };
	status?: TaskStatus | "any";
	limit?: number;
};

type Args = {
	params: Promise<{
		slug: string;
		[key: string]: string;
	}>;
};

export default async function TasksPage({ params: paramsPromise }: Args) {
	const searchParams = await paramsPromise;
	const tasks = await getCachedGlobal<"tasksPage">("tasksPage", 2)();

	if (!tasks) {
		// Handle case where tasks are not found
		return <div>No tasks found</div>;
	}

	const title = tasks?.title ?? "Tasks";
	const intro = tasks?.intro ?? "";
	const layout: TasksBlock[] = Array.isArray(tasks?.layout)
		? (tasks.layout as TasksBlock[])
		: [];

	const getParam = (k: string) => {
		const v = searchParams?.[k];
		return Array.isArray(v) ? v[0] : v;
	};

	return (
		<section className="container mx-auto max-w-4xl py-8 space-y-6">
			<header className="space-y-2">
				<h1 className="text-3xl font-bold">{title}</h1>
				{intro ? <p className="text-default-500">{intro}</p> : null}
			</header>

			<section>
				{layout
					.filter((b): b is TasksBlock => !!b && b.blockType === "tasks-list")
					.map((block) => {
						const cfgProject =
							typeof block.project === "object"
								? block.project?.id
								: block.project;
						const cfgStatus = block.status ?? "any";
						const cfgLimit = typeof block.limit === "number" ? block.limit : 25;

						const projectId = (getParam("project") || cfgProject) as
							| string
							| undefined;
						const status =
							(getParam("status") as TaskStatus | "any") || cfgStatus;
						const limitParam = getParam("limit");
						const pageParam = getParam("page");
						const limit = limitParam
							? Number(limitParam) || cfgLimit
							: cfgLimit;
						const page = pageParam ? Math.max(1, Number(pageParam) || 1) : 1;

						return (
							<TasksList
								key={`${projectId ?? "all"}-${status}-${limit}-${page}`}
								projectId={projectId}
								status={status}
								limit={limit}
								page={page}
							/>
						);
					})}
			</section>
		</section>
	);
}
