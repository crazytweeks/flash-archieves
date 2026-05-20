import type { EmailField } from "@payloadcms/plugin-form-builder/types";
import type {
	FieldErrorsImpl,
	FieldValues,
	UseFormRegister,
} from "react-hook-form";

import type React from "react";

import { Input } from "@heroui/input";
import { Width } from "../Width";
import { MailIcon } from "lucide-react";

export const Email: React.FC<
	EmailField & {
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
				fullWidth
				label={
					<span>
						{label}
						{required && (
							<span className="required">
								* <span className="sr-only">(required)</span>
							</span>
						)}
					</span>
				}
				placeholder="you@example.com"
				endContent={
					<MailIcon className="text-2xl text-default-400 pointer-events-none shrink-0" />
				}
				errorMessage={error}
				defaultValue={defaultValue}
				id={name}
				type="email"
				{...register(name, { pattern: /^\S[^\s@]*@\S+$/, required })}
			/>
		</Width>
	);
};
