"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Checkbox } from "@heroui/checkbox";
import { Divider } from "@heroui/divider";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { useEffect, useId, useState } from "react";
import type { User } from "@/payload-types";

type UserSettings = Pick<
	User,
	"name" | "email" | "username" | "profile" | "preferences"
>;

export function SettingsForm() {
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);
	const [data, setData] = useState<UserSettings | null>(null);

	const nameId = useId();
	const usernameId = useId();
	const emailId = useId();
	const phoneId = useId();
	const localeId = useId();
	const tzId = useId();
	const themeId = useId();

	useEffect(() => {
		let active = true;
		(async () => {
			try {
				// Fetch current user data from Payload API
				const res = await fetch("/api/users/me", {
					credentials: "include",
					cache: "no-store",
				});

				if (!res.ok) {
					throw new Error(`Failed to load user: ${res.status}`);
				}

				const json = await res.json();

				if (active && json.user) {
					setData({
						name: json.user.name,
						email: json.user.email,
						username: json.user.username,
						profile: json.user.profile || {},
						preferences: json.user.preferences || {},
					});
				}
			} catch (e: unknown) {
				const msg = e instanceof Error ? e.message : String(e);
				setError(msg || "Failed to load settings");
			} finally {
				if (active) setLoading(false);
			}
		})();
		return () => {
			active = false;
		};
	}, []);

	async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setSaving(true);
		setError(null);
		setSuccessMessage(null);

		try {
			const form = e.currentTarget;
			const formData = new FormData(form);

			const theme = String(formData.get("theme") || "system") as
				| "system"
				| "light"
				| "dark";

			const payload: Partial<User> = {
				name: String(formData.get("name") || ""),
				username: String(formData.get("username") || ""),
				profile: {
					phone: String(formData.get("phone") || ""),
				},
				preferences: {
					locale: String(formData.get("locale") || "en"),
					timezone: String(formData.get("timezone") || ""),
					theme,
					emailMarketing: formData.get("emailMarketing") === "on",
					productUpdates: formData.get("productUpdates") === "on",
				},
			};

			// Update user via Payload API
			const res = await fetch("/api/users/me", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				const errorData = await res.json();
				throw new Error(errorData.message || `Save failed: ${res.status}`);
			}

			const updated = await res.json();

			// Update local state
			if (updated.doc) {
				setData({
					name: updated.doc.name,
					email: updated.doc.email,
					username: updated.doc.username,
					profile: updated.doc.profile || {},
					preferences: updated.doc.preferences || {},
				});
			}

			setSuccessMessage("Settings saved successfully!");

			// Clear success message after 3 seconds
			setTimeout(() => setSuccessMessage(null), 3000);
		} catch (e: unknown) {
			const msg = e instanceof Error ? e.message : String(e);
			setError(msg || "Failed to save settings");
		} finally {
			setSaving(false);
		}
	}

	if (loading) {
		return (
			<Card>
				<CardBody>Loading settings…</CardBody>
			</Card>
		);
	}

	if (error && !data) {
		return (
			<Card>
				<CardBody className="text-danger">{error}</CardBody>
			</Card>
		);
	}

	const d = data || {
		name: "",
		email: "",
		username: "",
		profile: {},
		preferences: {},
	};

	return (
		<form onSubmit={onSubmit} className="space-y-6">
			{/* Success/Error Messages */}
			{successMessage && (
				<Card className="border-success-200 bg-success-50">
					<CardBody>
						<p className="text-success text-sm">{successMessage}</p>
					</CardBody>
				</Card>
			)}

			{error && (
				<Card className="border-danger-200 bg-danger-50">
					<CardBody>
						<p className="text-danger text-sm">{error}</p>
					</CardBody>
				</Card>
			)}

			{/* Account Information */}
			<Card>
				<CardHeader className="font-medium">Account Information</CardHeader>
				<CardBody className="grid gap-4">
					<Input
						label="Name"
						name="name"
						id={nameId}
						defaultValue={d.name || ""}
						isRequired
					/>
					<Input
						label="Username"
						name="username"
						id={usernameId}
						defaultValue={d.username || ""}
						isRequired
						description="Your unique username"
					/>
					<Input
						label="Email"
						name="email"
						id={emailId}
						type="email"
						defaultValue={d.email || ""}
						isDisabled
						description="Email cannot be changed here"
					/>
				</CardBody>
			</Card>

			<Divider />

			{/* Profile Details */}
			<Card>
				<CardHeader className="font-medium">Profile Details</CardHeader>
				<CardBody className="grid gap-4 md:grid-cols-2">
					<Input
						label="Phone"
						name="phone"
						id={phoneId}
						type="tel"
						defaultValue={d.profile?.phone || ""}
						placeholder="+1 234 567 8900"
					/>
				</CardBody>
			</Card>

			<Divider />

			{/* Preferences */}
			<Card>
				<CardHeader className="font-medium">Preferences</CardHeader>
				<CardBody className="grid gap-4 md:grid-cols-2">
					<Input
						label="Locale"
						name="locale"
						id={localeId}
						defaultValue={d.preferences?.locale || "en"}
						placeholder="en, es, fr, etc."
					/>
					<Input
						label="Timezone"
						name="timezone"
						id={tzId}
						placeholder="e.g. America/New_York"
						defaultValue={d.preferences?.timezone || ""}
					/>
					<Select
						label="Theme"
						name="theme"
						id={themeId}
						defaultSelectedKeys={[d.preferences?.theme || "system"]}
					>
						<SelectItem key="system">System</SelectItem>
						<SelectItem key="light">Light</SelectItem>
						<SelectItem key="dark">Dark</SelectItem>
					</Select>

					<div className="col-span-2 space-y-2 pt-4">
						<p className="text-sm font-medium text-default-700 mb-3">
							Notifications
						</p>
						<Checkbox
							name="emailMarketing"
							defaultSelected={Boolean(d.preferences?.emailMarketing)}
						>
							Receive marketing emails
						</Checkbox>
						<Checkbox
							name="productUpdates"
							defaultSelected={Boolean(d.preferences?.productUpdates)}
						>
							Product updates and announcements
						</Checkbox>
					</div>
				</CardBody>
			</Card>

			{/* Action Buttons */}
			<div className="flex justify-end gap-2">
				<Button type="submit" color="primary" isLoading={saving}>
					Save Changes
				</Button>
			</div>
		</form>
	);
}
