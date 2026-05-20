// Minimal Lexical JSON helper for Payload richText fields
// Produces a single-paragraph document from plain text
export function lexicalFromText(text: string) {
	return {
		root: {
			type: "root",
			format: "" as const,
			indent: 0,
			version: 1,
			direction: "ltr" as const,
			children: [
				{
					type: "paragraph",
					format: "" as const,
					indent: 0,
					version: 1,
					direction: "ltr" as const,
					children: [
						{
							type: "text",
							text,
							detail: 0,
							format: 0,
							mode: "normal",
							style: "",
							version: 1,
						},
					],
				},
			],
		},
	};
}
