import { emailTemplatePlugin } from 'payload-email-template';

const emailTemplateCMSPlugin = () =>
  emailTemplatePlugin({
    imageCollectionSlug: 'media', // (optional) collection for image uploads
    previewBreakpoints: [
      // (optional) default breakpoints
      { name: 'mobile', label: 'Mobile', width: 375, height: 667 },
      { name: 'desktop', label: 'Desktop', width: 1440, height: 900 },
    ],
    disableStyle: false, // (optional) allow custom style overrides, default: false

    macros: {
      // (optional) dynamic content for variables, functions, and config
      variables: {
        companyName: 'Your Company',
        user: { firstName: 'John', lastName: 'Doe' },
      },
      functions: {
        greet: (name) => `Hello, ${name}!`,
        formatPrice: (price) => `$${price.toFixed(2)}`,
      },
      config: {
        appName: 'My App',
        version: '1.0.0',
      },
    },

    collectionAccess: {
      admin({ req }) {
        const user = req.user;

        if (!user) {
          return false;
        }

        return !!(
          user &&
          'role' in user &&
          Array.isArray(user.role) &&
          (user.role.includes('admin') || user.role.includes('super-admin'))
        );
      },
    },
    enabled: true,
    endpointAccess: ({ req }) => {
      const user = req.user;

      if (!user) {
        return false;
      }

      return !!(
        user &&
        'role' in user &&
        Array.isArray(user.role) &&
        (user.role.includes('admin') || user.role.includes('super-admin'))
      );
    },
  });

export { emailTemplateCMSPlugin };
