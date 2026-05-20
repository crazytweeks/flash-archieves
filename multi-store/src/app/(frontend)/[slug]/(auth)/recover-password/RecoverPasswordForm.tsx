"use client";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import Link from "next/link";
import { type FormEvent, useId, useState } from "react";

export default function RecoverPasswordForm() {
	const emailId = useId();
	const [email, setEmail] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);

	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		setLoading(true);
		try {
			const res = await fetch("/api/auth/request-password-reset", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					email,
					redirectTo: `${window.location.origin}/account`,
				}),
			});
			if (!res.ok) throw new Error("Failed to send reset email");
			setSuccess(true);
		} catch (err: unknown) {
			setError(err instanceof Error ? err.message : "Something went wrong");
		} finally {
			setLoading(false);
		}
	}

	if (success) {
		return (
			<div className="text-center space-y-2">
				<p className="text-sm text-muted-foreground">
					If an account exists for {email}, a reset link has been sent.
				</p>
				<p className="text-sm">
					<Link
						className="font-medium text-primary hover:underline"
						href="/login"
					>
						Back to login
					</Link>
				</p>
			</div>
		);
	}

	return (
		<form onSubmit={onSubmit} className="space-y-4" aria-busy={loading}>
			<Input
				id={emailId}
				type="email"
				label="Email"
				isRequired
				value={email}
				onChange={(e) => setEmail(e.target.value)}
				placeholder="you@example.com"
			/>
			{error && <p className="text-sm text-red-600">{error}</p>}
			<div className="flex items-center justify-between">
				<Button
					type="submit"
					isDisabled={loading}
					isLoading={loading}
					color="primary"
					className="w-full"
				>
					{loading ? "Sending" : "Send reset link"}
				</Button>
				<Link
					className="text-sm text-muted-foreground hover:underline ml-4"
					href="/register"
				>
					Sign up
				</Link>
			</div>
		</form>
	);
}
