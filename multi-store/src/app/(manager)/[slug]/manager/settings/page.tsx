import type { Metadata } from "next";
import { Suspense } from "react";
import AppearanceSettingsCard from "./components/AppearanceSettingsCard";
import CacheRevalidationCard from "./components/CacheRevalidationCard";
import GeneralSettingsCard from "./components/GeneralSettingsCard";
import NotificationSettingsCard from "./components/NotificationSettingsCard";
import SecuritySettingsCard from "./components/SecuritySettingsCard";
import SettingsHeader from "./components/SettingsHeader";
import SystemConfigurationCard from "./components/SystemConfigurationCard";
import UserManagementCard from "./components/UserManagementCard";

export const metadata: Metadata = {
	title: "Settings - Manager",
	description: "System settings and configuration",
};

// This would typically fetch from your settings API/database
async function getSettingsData() {
	// Simulate loading settings from database
	return {
		general: {
			businessName: "Service Manager Pro",
			businessAddress: "123 Business St, City, State 12345",
			contactEmail: "contact@servicemanager.com",
			phoneNumber: "+1 (555) 123-4567",
			timeZone: "utc-5",
		},
		notifications: {
			newServiceOrders: true,
			orderStatusUpdates: true,
			lowStockAlerts: true,
			customerMessages: false,
			dailyReports: false,
			systemMaintenance: true,
		},
		userManagement: {
			defaultRole: "technician",
			autoAssignOrders: true,
			userRegistration: false,
			sessionTimeout: 120,
		},
		systemConfiguration: {
			currency: "usd",
			dateFormat: "mdy",
			enableApiAccess: false,
			debugMode: false,
			dataBackup: true,
		},
		security: {
			twoFactorAuth: true,
			passwordRequirements: true,
			maxLoginAttempts: 5,
			lockoutDuration: 30,
			auditLogging: true,
		},
		appearance: {
			theme: "light",
			colorScheme: "blue",
			compactMode: false,
			showAnimations: true,
		},
	};
}

export default async function SettingsPage() {
	const settingsData = await getSettingsData();

	return (
		<div
			className="p-6 max-w-7xl mx-auto"
			style={{ viewTransitionName: "settings-page" }}
		>
			{/* Header */}
			<SettingsHeader />

			{/* Settings Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* General Settings */}
				<Suspense
					fallback={
						<div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
					}
				>
					<GeneralSettingsCard initialSettings={settingsData.general} />
				</Suspense>

				{/* Notification Settings */}
				<Suspense
					fallback={
						<div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
					}
				>
					<NotificationSettingsCard
						initialSettings={settingsData.notifications}
					/>
				</Suspense>

				{/* User Management */}
				<Suspense
					fallback={
						<div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
					}
				>
					<UserManagementCard initialSettings={settingsData.userManagement} />
				</Suspense>

				{/* System Configuration */}
				<Suspense
					fallback={
						<div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
					}
				>
					<SystemConfigurationCard
						initialSettings={settingsData.systemConfiguration}
					/>
				</Suspense>

				{/* Security Settings */}
				<Suspense
					fallback={
						<div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
					}
				>
					<SecuritySettingsCard initialSettings={settingsData.security} />
				</Suspense>

				{/* Appearance */}
				<Suspense
					fallback={
						<div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
					}
				>
					<AppearanceSettingsCard initialSettings={settingsData.appearance} />
				</Suspense>

				{/* Cache Revalidation */}
				<Suspense
					fallback={
						<div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
					}
				>
					<CacheRevalidationCard />
				</Suspense>
			</div>
		</div>
	);
}
