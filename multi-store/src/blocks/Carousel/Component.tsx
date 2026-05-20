"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { CarouselBlockProps } from "@/payload-types";

interface CarouselProps extends CarouselBlockProps {
	disableInnerContainer?: boolean;
}

const Wrapper = ({
	children,
	disableInnerContainer,
}: {
	children: React.ReactNode;
	disableInnerContainer?: boolean;
}) => (
	<div className={disableInnerContainer ? undefined : "container mx-auto px-4"}>
		{children}
	</div>
);

export function CarouselComponent(props: CarouselProps) {
	const {
		slides = [],
		autoplay = true,
		interval = 5000,
		disableInnerContainer,
	} = props;
	const [index, setIndex] = useState(0);

	useEffect(() => {
		const slidesLength = slides?.length ?? 0;
		if (!autoplay || slidesLength <= 1) return;
		const id = setInterval(
			() => setIndex((i) => (i + 1) % slidesLength),
			interval ?? 3000,
		);
		return () => clearInterval(id);
	}, [autoplay, slides?.length, interval]);

	if (!slides?.length) return null;

	const active = slides[index];

	const src =
		typeof active.image === "string" ? active.image : active.image?.url || "";
	const alt = typeof active.image === "string" ? "" : active.image?.alt || "";

	return (
		<section className="relative overflow-hidden">
			<Wrapper>
				<div className="relative h-[360px] md:h-[480px] lg:h-[560px] rounded-xl overflow-hidden">
					{src && (
						<Image
							src={src}
							alt={alt}
							fill
							className="object-cover"
							sizes="100vw"
						/>
					)}
					{(active.heading || active.subheading) && (
						<div className="absolute inset-0 bg-black/30 text-white flex items-end p-6">
							<div>
								{active.heading && (
									<h2 className="text-2xl md:text-4xl font-bold">
										{active.heading}
									</h2>
								)}
								{active.subheading && (
									<p className="mt-2 text-lg">{active.subheading}</p>
								)}
							</div>
						</div>
					)}
				</div>

				{slides.length > 1 && (
					<div className="flex gap-2 justify-center mt-4">
						{slides.map((s, i) => (
							<button
								// keys derive from slide heading/url for stability
								key={`dot-${typeof s.image === "string" ? s.image : s.image?.url || i}`}
								type="button"
								onClick={() => setIndex(i)}
								className={`h-2 w-2 rounded-full ${i === index ? "bg-foreground" : "bg-foreground/30"}`}
								aria-label={`Go to slide ${i + 1}`}
							/>
						))}
					</div>
				)}
			</Wrapper>
		</section>
	);
}
