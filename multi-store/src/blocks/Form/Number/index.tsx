import type { TextField } from "@payloadcms/plugin-form-builder/types";
import type {
	FieldErrorsImpl,
	FieldValues,
	UseFormRegister,
} from "react-hook-form";

import type React from "react";

import { Width } from "../Width";
import { Input } from "@heroui/input";

export const Number: React.FC<
	TextField & {
		errors: Partial<FieldErrorsImpl>;
		register: UseFormRegister<FieldValues>;
	}
> = ({ name, defaultValue, errors, label, register, required, width }) => {
	const error =
		typeof errors[name]?.message === "string"
			? errors[name].message
			: undefined;
	return (
		<Width width={width}>
			<Input
				isRequired={required}
				fullWidth
				label={label}
				errorMessage={error}
				defaultValue={defaultValue}
				id={name}
				type="number"
				{...register(name, { required })}
			/>
		</Width>
	);
};
