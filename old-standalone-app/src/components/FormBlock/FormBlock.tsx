import {
  Button,
  Description,
  FieldError,
  Form,
  Input,
  Label,
  TextArea,
  TextField,
} from '@heroui/react';
import type React from 'react';

export interface FormBlockProps {
  title: string;
  description?: string;
  fields: {
    name: string;
    label: string;
    type: 'text' | 'email' | 'tel' | 'textarea';
    required?: boolean;
    placeholder?: string;
  }[];
  submitLabel?: string;
}

export const FormBlock: React.FC<FormBlockProps> = ({
  title,
  description,
  fields,
  submitLabel = 'Submit',
}) => {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24 animate-slide-up">
      <div className="mb-12 text-center">
        <h2 className="mb-4 text-4xl font-black tracking-tight md:text-5xl">{title}</h2>
        {description && <p className="text-lg text-foreground/60">{description}</p>}
      </div>

      <Form
        className="flex flex-col gap-8 rounded-[3rem] border border-divider bg-surface/50 p-12 shadow-2xl"
        validationBehavior="native"
      >
        {fields.map((field) => (
          <div key={field.name} className="flex flex-col gap-2">
            {field.type === 'textarea' ? (
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-black uppercase tracking-widest">
                  {field.label}
                </Label>
                <TextArea
                  name={field.name}
                  required={field.required}
                  placeholder={field.placeholder}
                  className="w-full"
                />
                <Description className="text-xs opacity-50">{field.placeholder}</Description>
              </div>
            ) : (
              <TextField
                type={field.type}
                name={field.name}
                isRequired={field.required}
                className="w-full"
              >
                <Label className="text-sm font-black uppercase tracking-widest">
                  {field.label}
                </Label>
                <Input placeholder={field.placeholder} />
                <Description className="text-xs opacity-50">{field.placeholder}</Description>
                <FieldError className="text-xs text-danger" />
              </TextField>
            )}
          </div>
        ))}

        <Button
          type="submit"
          variant="primary"
          className="mt-4 py-8 text-xl font-black uppercase tracking-widest shadow-2xl"
        >
          {submitLabel}
        </Button>
      </Form>
    </section>
  );
};
