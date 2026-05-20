export interface Doc {
	slug: string[];
	title: string;
	content: string;
}

export interface NavItem {
	title: string;
	slug: string;
	children?: NavItem[];
}
