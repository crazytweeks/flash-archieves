import { CheckboxField } from "./Checkbox";
import { Continent } from "./Continent";
import { Country } from "./Country";
import { Email } from "./Email";
import { Message } from "./Message";
import { Number } from "./Number";
import { PhoneInput } from "./Phone";
import { SelectField } from "./Select";
import { State } from "./State";
import { Text } from "./Text";
import { TextareaField } from "./Textarea";

export const fields = {
	checkbox: CheckboxField,
	country: Country,
	email: Email,
	message: Message,
	number: Number,
	select: SelectField,
	state: State,
	text: Text,
	textarea: TextareaField,
	contact: PhoneInput,
	continent: Continent,
};
