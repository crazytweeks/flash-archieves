export default function Hero1() {
	return (
		<section className="relative overflow-hidden bg-gradient-to-b from-background to-muted py-12 sm:py-16 md:py-20">
			<div className="container mx-auto px-4">
				<div className="mx-auto max-w-3xl text-center">
					<span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
						Showcase
					</span>
					<h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
						Blocks Showcase
					</h1>
					<p className="mt-4 text-muted-foreground">
						A simple hero used in the showcase route. Replace or extend as
						needed.
					</p>
					<div className="mt-6 flex items-center justify-center gap-3">
						<a
							href="/"
							className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:opacity-90"
						>
							Go to Home
						</a>
						<a
							href="/docs"
							className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
						>
							View Docs
						</a>
					</div>
				</div>
			</div>
		</section>
	);
}
