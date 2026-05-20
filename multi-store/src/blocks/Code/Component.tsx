"use client";

import { useState } from "react";
import type { CodeBlockProps } from "@/payload-types";
import { cn } from "@/utils/ui";

export interface CodeBlock extends CodeBlockProps {
	disableInnerContainer?: boolean;
	className?: string;
}

const Wrapper = ({
	children,
	disableInnerContainer = false,
}: {
	children: React.ReactNode;
	disableInnerContainer?: boolean;
}) => (
	<div className={disableInnerContainer ? undefined : "container mx-auto px-4"}>
		{children}
	</div>
);

export function CodeBlockComponent(props: CodeBlock) {
	const {
		title,
		language = "tsx",
		code,
		showCopy = true,
		className,
		id,
		disableInnerContainer,
	} = props;
	const [copied, setCopied] = useState(false);

	const onCopy = async () => {
		try {
			await navigator.clipboard.writeText(code ?? "");
			setCopied(true);
			setTimeout(() => setCopied(false), 1200);
		} catch {}
	};

	return (
		<section className="py-8" key={`code-block-${id}`}>
			<Wrapper disableInnerContainer={disableInnerContainer}>
				<div className="rounded-xl overflow-hidden border bg-background">
					<div className="flex items-center justify-between px-4 py-2 border-b">
						<div className="text-sm text-foreground-500">
							{title || language}
						</div>
						{showCopy && (
							<button
								type="button"
								onClick={onCopy}
								className="text-sm text-primary"
							>
								{copied ? "Copied" : "Copy"}
							</button>
						)}
					</div>
					<pre className={cn("p-4 overflow-auto text-sm", className)}>
						<code>{code}</code>
					</pre>
				</div>
			</Wrapper>
		</section>
	);
}
