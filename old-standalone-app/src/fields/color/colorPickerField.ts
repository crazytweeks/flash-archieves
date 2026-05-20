import type { Field, TextField } from 'payload';

type Props = Partial<TextField> | undefined;

export const colorPickerField = (props?: Props): Field => {
  const { label, name, admin } = props || {};

  return {
    name: name ?? 'color',
    label: label ?? 'Color',
    type: 'text',
    admin: {
      components: {
        Field: {
          path: '@/fields/color/AdminColorPicker#AdminColorPicker',
          exportName: 'AdminColorPicker',
        },
      },
      ...admin,
    },
  };
};
