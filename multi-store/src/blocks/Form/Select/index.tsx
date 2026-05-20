import type { SelectField as SelectFieldType } from "@payloadcms/plugin-form-builder/types";
import type { Control, FieldErrorsImpl, FieldValues } from "react-hook-form";

import { Select, SelectItem } from "@heroui/select";

import type React from "react";
import { Controller } from "react-hook-form";

import { Error } from "../Error";
import { Width } from "../Width";

export const SelectField: React.FC<
	SelectFieldType & {
		control: Control<FieldValues, any>;
		errors: Partial<
			FieldErrorsImpl<{
				[x: string]: any;
			}>
		>;
	}
> = ({
	name,
	control,
	errors,
	label,
	options,
	required,
	width,
	placeholder,
}) => {
	return (
		<Width width={width}>
			<Controller
				control={control}
				defaultValue=""
				name={name}
				render={({ field: { onChange, value } }) => {
					const controlledValue = options.find((t) => t.value === value);

					return (
						<Select
							label={label}
							placeholder={placeholder}
							value={controlledValue?.value}
							onChange={(val) => onChange(val)}
						>
							{options.map(({ label, value }) => (
								<SelectItem key={value}>{label}</SelectItem>
							))}
						</Select>
					);
				}}
				rules={{ required }}
			/>
			{required && errors[name] && <Error />}
		</Width>
	);
};
