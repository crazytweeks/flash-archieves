import { getPayload, type Where } from "payload";
import payloadConfig from "@/payload.config";

export type TaskStatus = "todo" | "in-progress" | "blocked" | "done";

export async function queryTasks(opts: {
	projectId?: string;
	status?: TaskStatus | "any";
	limit?: number;
	page?: number;
}) {
	try {
		const payload = await getPayload({
			config: payloadConfig,
		});
		const where: Where = {
			...(opts.projectId ? { project: { equals: opts.projectId } } : {}),
			...(opts.status && opts.status !== "any"
				? { status: { equals: opts.status } }
				: {}),
		} as Where;

		const res = await payload
			.find({
				collection: "tasks",
				limit: opts.limit ?? 25,
				page: opts.page ?? 1,
				where,
				depth: 1,
				sort: "-updatedAt,-createdAt",
			})
			.catch((error) => {
				console.error("Error querying tasks:", error);
				return { docs: [], totalDocs: 0 };
			});
		return res;
	} catch (error) {
		console.error("Error querying tasks:", error);
		return { docs: [], totalDocs: 0 };
	}
}
