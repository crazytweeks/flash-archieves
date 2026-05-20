"use client";

type Props = { markdown: string };

export default function MarkdownRenderer({ markdown }: Props) {
	return (
		<div className="prose prose-sm max-w-none">
			<p>Markdown renderer temporarily disabled for Docker build</p>
			<pre className="bg-gray-100 p-4 rounded text-xs overflow-auto">
				{markdown.substring(0, 500)}
				{markdown.length > 500 ? "..." : ""}
			</pre>
		</div>
	);
}
