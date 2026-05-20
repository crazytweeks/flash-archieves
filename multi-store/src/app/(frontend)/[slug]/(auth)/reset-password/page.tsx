"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { useId, useState } from "react";

type PageProps = { params: Promise<{ slug: string }> };

export default async function ResetPasswordPage({ params }: PageProps) {
	await params;
	// Client-side: read token from current URL
	const token =
		typeof window !== "undefined"
			? (new URLSearchParams(window.location.search).get("token") ?? "")
			: "";

	return (
		<div className="container mx-auto px-4 py-8 max-w-md">
			<Card>
				<CardBody className="space-y-4">
					<div>
						<h1 className="text-xl font-semibold">Reset your password</h1>
						<p className="text-sm text-muted-foreground">
							Enter a new password for your account.
						</p>
					</div>
					<ResetPasswordForm token={token} />
					<div className="mt-4 text-sm flex justify-between">
						<a
							className="text-muted-foreground hover:underline"
							href="/recover-password"
						>
							Forgot password?
						</a>
						<a
							className="text-muted-foreground hover:underline"
							href="/register"
						>
							Sign up
						</a>
					</div>
				</CardBody>
			</Card>
		</div>
	);
}

function ResetPasswordForm({ token }: { token?: string }) {
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState<string | null>(null);
	const passId = useId();
	const pass2Id = useId();

	async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setSaving(true);
		setError(null);
		setSuccess(null);
		try {
			const form = e.currentTarget;
			const fd = new FormData(form);
			const password = String(fd.get("password") || "");
			const confirm = String(fd.get("confirm") || "");
			if (!password || password !== confirm) {
				throw new Error("Passwords do not match");
			}
			if (!token) throw new Error("Missing reset token");
			const res = await fetch(`/api/auth/reset-password`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ token, newPassword: password }),
			});
			const body = await res.json();
			if (!res.ok) {
				setError(body.message ?? "Unknown error");
			} else {
				setSuccess("Password updated. You can now sign in.");
				form.reset();
			}
		} catch (e) {
			setError(e instanceof Error ? e.message : String(e));
		} finally {
			setSaving(false);
		}
	}

	return (
		<form onSubmit={onSubmit} className="space-y-4">
			<Input
				id={passId}
				name="password"
				type="password"
				label="New password"
				required
			/>
			<Input
				id={pass2Id}
				name="confirm"
				type="password"
				label="Confirm password"
				required
			/>
			{error ? <div className="text-danger text-sm">{error}</div> : null}
			{success ? (
				<div className="space-y-2">
					<div className="text-success text-sm">{success}</div>
					<p>
						<a
							className="font-medium text-primary hover:underline"
							href="/login"
						>
							Back to login
						</a>
					</p>
				</div>
			) : null}
			<div className="flex justify-end">
				<Button type="submit" color="primary" isLoading={saving}>
					Update password
				</Button>
			</div>
		</form>
	);
}
