const ShieldLockIcon = ({
	className = "",
	size = 120,
}: {
	className?: string;
	size?: number;
}) => {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
		>
			<title>Locked</title>
			<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
			<rect x="8" y="11" width="8" height="5" rx="1" />
			<path d="M12 11v-1a2 2 0 1 0-2-2" />
		</svg>
	);
};

export default ShieldLockIcon;
