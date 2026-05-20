"use client";
import type React from "react";

export type Service = {
	id: number | string;
	name: string;
	description?: string;
	features?: string[];
	price?: string;
	duration?: string;
	popular?: boolean;
	icon?: React.ReactNode;
};

export function Services({ services }: { services: Service[] }) {
	return (
		<section className="py-10">
			<div className="container mx-auto px-4">
				<h2 className="mb-6 text-2xl font-semibold">Our Services</h2>
				<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{services.map((s) => (
						<article
							key={s.id}
							className="rounded-lg border bg-card p-5 text-card-foreground shadow-sm"
						>
							<div className="mb-3 flex items-center gap-2">
								{s.icon ? <span className="text-primary">{s.icon}</span> : null}
								<h3 className="text-lg font-medium">{s.name}</h3>
								{s.popular ? (
									<span className="ml-auto rounded bg-primary/10 px-2 py-0.5 text-xs text-primary">
										Popular
									</span>
								) : null}
							</div>
							{s.description ? (
								<p className="mb-3 text-sm text-muted-foreground">
									{s.description}
								</p>
							) : null}
							{s.features?.length ? (
								<ul className="mb-3 list-inside list-disc space-y-1 text-sm">
									{s.features.map((f, i) => (
										<li key={`${s.id}-f-${i}`}>{f}</li>
									))}
								</ul>
							) : null}
							<div className="mt-2 flex items-center gap-3 text-sm">
								{s.price ? (
									<span className="font-medium">{s.price}</span>
								) : null}
								{s.duration ? (
									<span className="text-muted-foreground">{s.duration}</span>
								) : null}
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
