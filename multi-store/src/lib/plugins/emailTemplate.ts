import { emailTemplatePlugin } from "payload-email-template";

const emailTemplateCMSPlugin = () =>
	emailTemplatePlugin({
		imageCollectionSlug: "media", // (optional) collection for image uploads
		previewBreakpoints: [
			// (optional) default breakpoints
			{ name: "mobile", label: "Mobile", width: 375, height: 667 },
			{ name: "desktop", label: "Desktop", width: 1440, height: 900 },
		],
		disableStyle: false, // (optional) allow custom style overrides, default: false
		//   // ...other options
	});

export { emailTemplateCMSPlugin };
