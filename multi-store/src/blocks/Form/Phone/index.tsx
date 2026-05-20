import type { TextField } from "@payloadcms/plugin-form-builder/types";
import type {
	FieldErrorsImpl,
	FieldValues,
	UseFormRegister,
} from "react-hook-form";

import type React from "react";

import { Width } from "../Width";
import { Input } from "@heroui/input";
import { PhoneCall } from "lucide-react";

const phonePatternRegex = /^\+?[1-9]\d{1,14}$/;
// This regex matches E.164 format, which is a standard for international phone numbers.
// It allows for an optional '+' at the start, followed by a digit from 1-9, and then up to 14 digits.

export const PhoneInput: React.FC<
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
				errorMessage={error}
				defaultValue={defaultValue}
				id={name}
				type="tel"
				endContent={
					<PhoneCall className="text-2xl text-default-400 pointer-events-none shrink-0" />
				}
				{...register(name, { required, pattern: phonePatternRegex })}
			/>
		</Width>
	);
};
