"use client";

import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState } from "react";

type Props = { slug: string };

export default function LoginForm(_props: Props) {
	const router = useRouter();
	const emailId = useId();
	const passwordId = useId();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		setLoading(true);
		try {
			const res = await fetch("/api/auth/sign-in/email", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password }),
			});
			if (!res.ok) {
				let msg = "Invalid credentials";
				try {
					const data = (await res.json()) as { message?: string };
					if (data?.message) msg = data.message;
				} catch {}
				throw new Error(msg);
			}
			router.push("/account");
			router.refresh();
		} catch (err: unknown) {
			setError(err instanceof Error ? err.message : "Login failed");
		} finally {
			setLoading(false);
		}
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
				autoComplete="email"
				placeholder="you@example.com"
			/>
			<Input
				id={passwordId}
				type="password"
				label="Password"
				isRequired
				value={password}
				onChange={(e) => setPassword(e.target.value)}
				autoComplete="current-password"
				placeholder="••••••••"
			/>
			{error && <p className="text-sm text-red-600">{error}</p>}
			<Button
				type="submit"
				isDisabled={loading}
				isLoading={loading}
				color="primary"
				className="w-full"
			>
				{loading ? "Signing in…" : "Sign in"}
			</Button>
		</form>
	);
}
