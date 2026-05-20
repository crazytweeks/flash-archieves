"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Tab, Tabs } from "@heroui/tabs";
import { Clock, RefreshCw, Route, Tag, Zap } from "lucide-react";
import { useState } from "react";
import type { SuggestionData, TenantData } from "../types";
import { MultiHostStatus } from "./MultiHostStatus";
import { RevalidationByPath } from "./RevalidationByPath";
import { RevalidationByTag } from "./RevalidationByTag";
import { RevalidationHistory } from "./RevalidationHistory";
import { RevalidationPresets } from "./RevalidationPresets";

interface RevalidationManagerProps {
	tenantData: TenantData;
	suggestions: SuggestionData;
}

interface RevalidationEvent {
	type: "tags" | "paths" | "preset";
	items: string[];
	status: "success" | "error" | "partial";
	message: string;
	presetName?: string;
}

export const RevalidationManager = ({
	tenantData,
	suggestions,
}: RevalidationManagerProps) => {
	const [activeTab, setActiveTab] = useState("presets");
	const [lastRevalidation, setLastRevalidation] =
		useState<RevalidationEvent | null>(null);

	const handleRevalidationComplete = (result: RevalidationEvent) => {
		setLastRevalidation(result);
		// Switch to history tab to show the result
		setActiveTab("history");
	};

	const tabs = [
		{
			key: "presets",
			title: "Quick Actions",
			icon: <Zap className="w-4 h-4" />,
			content: (
				<RevalidationPresets
					tenantData={tenantData}
					onRevalidationComplete={handleRevalidationComplete}
				/>
			),
		},
		{
			key: "tags",
			title: "By Tags",
			icon: <Tag className="w-4 h-4" />,
			content: (
				<RevalidationByTag
					tenantData={tenantData}
					suggestions={suggestions}
					onRevalidationComplete={handleRevalidationComplete}
				/>
			),
		},
		{
			key: "paths",
			title: "By Paths",
			icon: <Route className="w-4 h-4" />,
			content: (
				<RevalidationByPath
					tenantData={tenantData}
					suggestions={suggestions}
					onRevalidationComplete={handleRevalidationComplete}
				/>
			),
		},
		{
			key: "history",
			title: "History",
			icon: <Clock className="w-4 h-4" />,
			content: (
				<RevalidationHistory
					tenantData={tenantData}
					newRevalidation={lastRevalidation}
				/>
			),
		},
	];

	return (
		<div className="max-w-6xl mx-auto p-6 space-y-6">
			<Card>
				<CardHeader>
					<div className="flex items-center gap-3">
						<RefreshCw className="w-6 h-6 text-primary" />
						<div>
							<h1 className="text-2xl font-bold">Cache Revalidation</h1>
							<p className="text-muted-foreground">
								Manage cache invalidation for{" "}
								{tenantData.connectedHosts?.length} hosts
							</p>
						</div>
						<div className="ml-auto">
							<Chip variant="flat" size="sm">
								{tenantData.domain}
							</Chip>
						</div>
					</div>
				</CardHeader>
				<CardBody>
					<MultiHostStatus tenantData={tenantData} />
				</CardBody>
			</Card>

			<Card>
				<CardBody className="p-0">
					<Tabs
						aria-label="Revalidation options"
						selectedKey={activeTab}
						onSelectionChange={(key) => setActiveTab(key as string)}
						className="w-full"
						classNames={{
							tabList:
								"gap-6 w-full relative rounded-none p-0 border-b border-divider",
							cursor: "w-full bg-primary",
							tab: "max-w-fit px-0 h-12",
							tabContent: "group-data-[selected=true]:text-primary",
						}}
					>
						{tabs.map((tab) => (
							<Tab
								key={tab.key}
								title={
									<div className="flex items-center space-x-2">
										{tab.icon}
										<span>{tab.title}</span>
									</div>
								}
							>
								<div className="p-6">{tab.content}</div>
							</Tab>
						))}
					</Tabs>
				</CardBody>
			</Card>
		</div>
	);
};
