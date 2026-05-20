import { themeManagementPlugin } from '@kilivi/payloadcms-theme-management';

export const themeManagementCMSPlugin = () =>
  themeManagementPlugin({
    enabled: true,
    targetCollection: 'tenants',
    defaultTheme: 'solar',
    includeColorModeToggle: true,
    enableLogging: false,
    enableAdvancedFeatures: true,
    useStandaloneCollection: false,
    includeBrandIdentity: true,
    includeCustomCSS: true,

    // standaloneCollectionSlug: 'custom-themes',
    // standaloneCollectionLabel: 'Custom Themes',
    // themePresets: [{
    // 	label: 'Default',
    // 	name: 'default',
    // 	borderRadius: "small",
    // }]
  });
