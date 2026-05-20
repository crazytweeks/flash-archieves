import type { TextField } from "@payloadcms/plugin-form-builder/types";
import type {
	FieldErrorsImpl,
	FieldValues,
	UseFormRegister,
} from "react-hook-form";

import type React from "react";
import { Textarea } from "@heroui/input";
import { Width } from "../Width";

export const TextareaField: React.FC<
	TextField & {
		errors: Partial<FieldErrorsImpl>;
		register: UseFormRegister<FieldValues>;
		rows?: number;
	}
> = ({
	name,
	defaultValue,
	errors,
	label,
	register,
	required,
	rows = 3,
	width,
}) => {
	const error =
		typeof errors[name]?.message === "string"
			? errors[name].message
			: undefined;

	return (
		<Width width={width}>
			<Textarea
				fullWidth
				placeholder={label}
				required={required}
				errorMessage={error}
				defaultValue={defaultValue}
				id={name}
				rows={rows}
				{...register(name, { required })}
			/>
		</Width>
	);
};
