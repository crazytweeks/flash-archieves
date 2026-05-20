import type { FormBlockProps } from "@/payload-types";

type FormType =
	| Exclude<NonNullable<FormBlockProps["form"]>, string>["fields"]
	| any[];

export const buildInitialFormState = (fields: FormType) => {
	return fields?.reduce((initialSchema, field) => {
		if (field.blockType === "checkbox") {
			return {
				...initialSchema,
				[field.name]: field.defaultValue,
			};
		}
		if (field.blockType === "country") {
			return {
				...initialSchema,
				[field.name]: "",
			};
		}
		if (field.blockType === "email") {
			return {
				...initialSchema,
				[field.name]: "",
			};
		}
		if (field.blockType === "text") {
			return {
				...initialSchema,
				[field.name]: "",
			};
		}
		if (field.blockType === "select") {
			return {
				...initialSchema,
				[field.name]: "",
			};
		}
		if (field.blockType === "state") {
			return {
				...initialSchema,
				[field.name]: "",
			};
		}

		return initialSchema;
	}, {});
};
