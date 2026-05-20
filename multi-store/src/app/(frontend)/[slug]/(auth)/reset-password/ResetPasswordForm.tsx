"use client";

import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { useId, useState } from "react";

export function ResetPasswordForm({ token }: { token?: string }) {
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
			if (!res.ok) throw new Error(`Failed: ${res.status}`);
			setSuccess("Password updated. You can now sign in.");
			form.reset();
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
			{success ? <div className="text-success text-sm">{success}</div> : null}
			<div className="flex justify-end">
				<Button type="submit" color="primary" isLoading={saving}>
					Update password
				</Button>
			</div>
		</form>
	);
}
