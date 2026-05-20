"use client";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState } from "react";

type Props = { slug: string };

export default function SignupForm({ slug }: Props) {
	const router = useRouter();
	const nameId = useId();
	const emailId = useId();
	const passwordId = useId();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		setLoading(true);
		try {
			const res = await fetch("/api/auth/sign-up/email", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ name, email, password }),
			});
			if (!res.ok) throw new Error("Signup failed");
			router.push(`/${slug}`);
			router.refresh();
		} catch (err: unknown) {
			setError(err instanceof Error ? err.message : "Signup failed");
		} finally {
			setLoading(false);
		}
	}

	return (
		<form onSubmit={onSubmit} className="space-y-4">
			<Input
				id={nameId}
				type="text"
				label="Name"
				isRequired
				value={name}
				onChange={(e) => setName(e.target.value)}
				placeholder="Your name"
			/>
			<Input
				id={emailId}
				type="email"
				label="Email"
				isRequired
				value={email}
				onChange={(e) => setEmail(e.target.value)}
				placeholder="you@example.com"
			/>
			<Input
				id={passwordId}
				type="password"
				label="Password"
				isRequired
				value={password}
				onChange={(e) => setPassword(e.target.value)}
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
				{loading ? "Creating account…" : "Create account"}
			</Button>
		</form>
	);
}
