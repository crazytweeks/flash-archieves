"use client";
import { useTheme } from "next-themes";
import { useEffect, useLayoutEffect } from "react";

interface Props {
	theme: string | null;
	children?: React.ReactNode;
}

export default function ThemeApplier({ theme, children }: Props) {
	const { setTheme } = useTheme();
	useLayoutEffect(() => {
		if (theme) setTheme(theme);
	}, [theme, setTheme]);
	useEffect(() => {
		if (theme) setTheme(theme);
	}, [theme, setTheme]);
	return <>{children}</>;
}
