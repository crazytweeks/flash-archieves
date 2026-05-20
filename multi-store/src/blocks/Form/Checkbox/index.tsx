import type { CheckboxField as CheckboxFieldType } from "@payloadcms/plugin-form-builder/types";
import type {
	FieldErrorsImpl,
	FieldValues,
	UseFormRegister,
} from "react-hook-form";
import { Checkbox } from "@heroui/checkbox";

import { useFormContext } from "react-hook-form";

import { Label } from "@/components/ui/label";
import type React from "react";

import { Width } from "../Width";

export const CheckboxField: React.FC<
	CheckboxFieldType & {
		errors: Partial<FieldErrorsImpl>;
		register: UseFormRegister<FieldValues>;
	}
> = ({ name, defaultValue, errors, label, register, required, width }) => {
	const props = register(name, { required: required });
	const { setValue } = useFormContext();

	return (
		<Width width={width}>
			<Checkbox
				defaultSelected={defaultValue}
				id={name}
				{...props}
				isRequired={required}
				onValueChange={(checked) => {
					setValue(props.name, checked);
				}}
				isDisabled={props.disabled}
			>
				{label}
			</Checkbox>
			{/* {errors[name] && <Error />} */}
		</Width>
	);
};
