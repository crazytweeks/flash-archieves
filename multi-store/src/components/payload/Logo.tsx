import Image from "next/image";

export default function Logo() {
	return (
		<div>
			<Image
				// className="h-auto object-cover"
				src={"/flash/LOGO.png"}
				alt=""
				width={200}
				height={0}
				className="h-auto object-cover"
			/>
		</div>
	);
}
