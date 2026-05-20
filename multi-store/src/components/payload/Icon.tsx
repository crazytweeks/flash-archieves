import Image from "next/image";

export default function Icon() {
	return (
		<div>
			<Image
				height={40}
				width={60}
				src={"/flash/logo-color_prev_ui.png"}
				alt=""
			/>
		</div>
	);
}
