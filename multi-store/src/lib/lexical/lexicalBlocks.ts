import type { Block } from "payload";
import { AlertBlock } from "@/blocks/AlertBlock/config";
import { ArchiveBlock } from "@/blocks/ArchiveBlock/config";
import { BannerBlock } from "@/blocks/Banner/config";
import { CallToActionBlock } from "@/blocks/CallToAction/config";
import { Content } from "@/blocks/Content/config";
import { CustomHeroBlock } from "@/blocks/CustomHero/config";

const lexicalBlocks: Block[] = [
	CallToActionBlock,
	BannerBlock,
	AlertBlock,
	ArchiveBlock,
	Content,
	CustomHeroBlock,
];

export { lexicalBlocks };
