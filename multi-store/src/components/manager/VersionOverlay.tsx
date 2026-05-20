import packageInfo from "../../../package.json";

export function VersionOverlay() {
	return (
		<div className="fixed bottom-2 right-2 z-50">
			<div className="bg-background/80 backdrop-blur-sm border border-border rounded-lg px-3 py-1.5 text-xs text-muted-foreground shadow-sm">
				<div className="flex items-center gap-2">
					<span className="font-medium">v{packageInfo.version}</span>
					<span className="text-muted-foreground/60">•</span>
					<span className="text-muted-foreground/80">{packageInfo.name}</span>
				</div>
			</div>
		</div>
	);
}
