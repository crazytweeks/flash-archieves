import type { CountryField } from "@payloadcms/plugin-form-builder/types";
import type { Control, FieldErrorsImpl } from "react-hook-form";

import { Select, SelectItem } from "@heroui/select";

import type React from "react";
import { Controller } from "react-hook-form";

import { Width } from "../Width";
import { countryOptions } from "./options";

export const Country: React.FC<
	CountryField & {
		control: Control;
		errors: Partial<FieldErrorsImpl>;
	}
> = ({ name, control, errors, label, required, width, defaultValue }) => {
	const error =
		typeof errors[name]?.message === "string"
			? errors[name].message
			: undefined;

	return (
		<Width width={width}>
			<Controller
				control={control}
				defaultValue={defaultValue}
				name={name}
				render={({ field: { onChange, value, disabled } }) => {
					const controlledValue = countryOptions.find((t) => t.value === value);

					return (
						<Select
							label={label}
							// placeholder={placeholder}
							value={controlledValue?.value}
							onSelectionChange={(val) => onChange(val)}
							isDisabled={disabled}
							errorMessage={error}
							isRequired={required}
						>
							{countryOptions.map(({ label, value }) => {
								return <SelectItem key={value}>{label}</SelectItem>;
							})}
						</Select>
					);
				}}
				rules={{ required }}
			/>
			{/* {errors[name] && <Error />} */}
		</Width>
	);
};
