import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import type { Doc, NavItem } from "@/types/docs";

export type { Doc, NavItem };

const docsRoot = path.resolve(process.cwd(), "docs");

export const getDocs = cache(async (): Promise<Doc[]> => {
	const files = await readDirRecursive(docsRoot);
	const docs = await Promise.all(
		files
			.filter((file) => file.endsWith(".md"))
			.map(async (file) => {
				const content = await fs.readFile(file, "utf-8");
				const slug = path
					.relative(docsRoot, file)
					.replace(/\.md$/, "")
					.split(path.sep);
				const title = formatTitle(slug[slug.length - 1]);
				return { slug, title, content };
			}),
	);
	return docs;
});

export const getDoc = cache(async (slug: string[]): Promise<Doc | null> => {
	const docs = await getDocs();
	return docs.find((doc) => doc.slug.join("/") === slug.join("/")) ?? null;
});

export const getNavItems = cache(async (): Promise<NavItem[]> => {
	const files = await readDirRecursive(docsRoot);
	const navItems = buildNavTree(files, docsRoot);
	return navItems;
});

async function readDirRecursive(dir: string): Promise<string[]> {
	const entries = await fs.readdir(dir, { withFileTypes: true });
	const files = await Promise.all(
		entries.map(async (entry) => {
			const fullPath = path.join(dir, entry.name);
			return entry.isDirectory() ? readDirRecursive(fullPath) : fullPath;
		}),
	);
	return files.flat();
}

function buildNavTree(files: string[], root: string): NavItem[] {
	const tree: NavItem[] = [];
	for (const file of files) {
		if (!file.endsWith(".md")) continue;

		const relativePath = path.relative(root, file);
		const parts = relativePath.replace(/\.md$/, "").split(path.sep);
		let currentLevel = tree;

		for (let i = 0; i < parts.length; i++) {
			const part = parts[i];
			const slug = parts.slice(0, i + 1).join("/");
			let node = currentLevel.find((item) => item.slug === slug);

			if (!node) {
				node = {
					title: formatTitle(part),
					slug: slug,
					children: i === parts.length - 1 ? undefined : [],
				};
				currentLevel.push(node);
			}

			if (node.children) {
				currentLevel = node.children;
			}
		}
	}
	return tree;
}

function formatTitle(slugPart: string): string {
	return slugPart
		.split("-")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}
