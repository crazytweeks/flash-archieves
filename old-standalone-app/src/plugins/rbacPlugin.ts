import { payloadRBAC } from './custom/payload-rbac';

export const rbacCMSPlugin = () =>
  payloadRBAC({
    collections: {
      include: ['policies', 'media', 'pages', 'forms', 'form-submissions', 'posts'], // Apply RBAC to all collections except users
    },
    globals: {
      exclude: [],
    },
    disableDefaultAccess: true,
    roleField: {
      options: [
        { label: 'User', value: 'user' },
        { label: 'Admin', value: 'admin' },
        { label: 'Super Admin', value: 'super-admin' },
        { label: 'Custom', value: 'custom' },
      ],
      defaultRole: 'user',
      adminRoles: ['admin', 'super-admin'],
      superAdminRoles: ['super-admin'],
      rbacTriggerRoles: ['custom'],
    },
    customPermissions: [
      {
        key: 'canCleanLogs',
        label: 'Can Clean Logs',
      },
    ],
    debugger: {
      logging: false, // Disable logging in production
      skipRBAC: false,
    },
    experimentalFlags: {
      tableView: false, // Enable experimental table view for permissions
    },
    overrides: {
      roleFieldName: 'roles',
    },
  });
