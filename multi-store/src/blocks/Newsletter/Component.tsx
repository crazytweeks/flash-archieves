"use client";

import { useState } from "react";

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
export interface NewsletterProps {
	blockType?: "newsletter";
	title?: string;
	subtitle?: string;
	placeholder?: string;
	buttonLabel?: string;
	consentText?: string;
	successMessage?: string;
	actionUrl?: string;
	disableInnerContainer?: boolean;
}

export function NewsletterComponent(props: NewsletterProps) {
	const {
		title,
		subtitle,
		placeholder = "you@example.com",
		buttonLabel = "Subscribe",
		consentText,
		successMessage = "Thanks for subscribing!",
		actionUrl,
		disableInnerContainer,
	} = props;
	const [ok, setOk] = useState(false);

	return (
		<section className="py-10">
			<Wrapper disableInnerContainer={disableInnerContainer}>
				<div className="mx-auto max-w-xl text-center">
					{title && <h2 className="text-2xl md:text-3xl font-bold">{title}</h2>}
					{subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
					<form
						onSubmit={(e) => {
							if (!actionUrl) {
								e.preventDefault();
								setOk(true);
							}
						}}
						action={actionUrl}
						method="post"
						className="mt-6 flex gap-2"
					>
						<input
							type="email"
							required
							placeholder={placeholder}
							className="flex-1 rounded-md border px-3 py-2 text-sm"
							name="email"
						/>
						<button
							type="submit"
							className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
						>
							{buttonLabel}
						</button>
					</form>
					{consentText && (
						<p className="mt-2 text-xs text-muted-foreground">{consentText}</p>
					)}
					{ok && (
						<p className="mt-3 text-sm text-green-600">{successMessage}</p>
					)}
				</div>
			</Wrapper>
		</section>
	);
}
