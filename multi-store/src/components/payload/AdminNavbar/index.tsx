"use client";

import { useRouter, useSelectedLayoutSegments } from "next/navigation";
import { PayloadAdminBar, type PayloadAdminBarProps } from "payload-admin-bar";
import { useCallback, useState } from "react";

import "./index.scss";

import { getClientSideURL } from "@/utils/getURL";
import { cn } from "@/utils/ui";

const baseClass = "admin-bar";

const collectionLabels = {
	pages: {
		plural: "Pages",
		singular: "Page",
	},
	posts: {
		plural: "Posts",
		singular: "Post",
	},
	// projects: {
	// 	plural: "Projects",
	// 	singular: "Project",
	// },
};

const Title = () => <span>Dashboard</span>;

export const AdminNavbar = (props: {
	adminBarProps?: PayloadAdminBarProps;
}) => {
	const { adminBarProps } = props || {};
	const segments = useSelectedLayoutSegments();
	const [show, setShow] = useState(false);

	// @ts-expect-error `collectionLabels` might not have a type
	const collection = collectionLabels?.[segments?.[1]]
		? segments?.[1]
		: "pages";
	const router = useRouter();

	const onAuthChange = useCallback((user: any) => {
		setShow(user?.id);
	}, []);

	// @ts-expect-error `collectionLabels` might not have a type
	const currentCollection = collectionLabels?.[collection];

	return (
		<div
			className={cn(baseClass, "bg-black py-2 text-white", {
				block: show,
				hidden: !show,
			})}
		>
			<div className="container">
				<PayloadAdminBar
					apiPath="/api/administrators"
					{...adminBarProps}
					className="py-2 text-white"
					classNames={{
						controls: "font-medium text-white",
						logo: "text-white",
						user: "text-white",
					}}
					cmsURL={getClientSideURL()}
					collection={collection}
					collectionLabels={{
						plural: currentCollection?.plural || "Pages",
						singular: currentCollection?.singular || "Page",
					}}
					logo={<Title />}
					onAuthChange={onAuthChange}
					onPreviewExit={() => {
						fetch("/next/exit-preview").then(() => {
							router.push("/");
							router.refresh();
						});
					}}
					style={{
						backgroundColor: "transparent",
						padding: 0,
						position: "relative",
						zIndex: "unset",
					}}
				/>
			</div>
		</div>
	);
};
