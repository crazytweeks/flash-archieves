import type { LexicalEditor } from "@payloadcms/richtext-lexical/lexical";

import { useEffect, useState } from "react";
import type { TextFontFamilyItem } from "../feature.client";
import { FontFamilyPicker } from "./TextFontFamilyPicker";

export const Dropdown = ({
	editor,
	item,
}: {
	editor: LexicalEditor;
	item: TextFontFamilyItem;
}) => {
	const [activeFontFamily, setActiveFontFamily] = useState<string>("");

	const onChange = (fontFamily: string) => {
		editor.dispatchCommand(item.command, { fontFamily });
		setActiveFontFamily(fontFamily || "");
	};

	useEffect(() => {
		editor.read(() => {
			const current = item.current ? item.current() : null;
			if (current) setActiveFontFamily(current);
		});
	}, [editor, item]);

	return (
		<FontFamilyPicker
			fontFamily={activeFontFamily}
			onChange={onChange}
			method={item.method}
			scroll={item.scroll}
			fontFamilies={item.fontFamilies}
			customFontFamily={item.customFontFamily}
		/>
	);
};
