import type { TabsField } from "payload";
import { AlertBlock } from "@/blocks/AlertBlock/config";
import { ArchiveBlock } from "@/blocks/ArchiveBlock/config";
import { BannerBlock } from "@/blocks/Banner/config";
import { CallToActionBlock } from "@/blocks/CallToAction/config";
import { CarouselBlock } from "@/blocks/Carousel/config";
import { CategoryGridBlock } from "@/blocks/CategoryGrid/config";
import { CodeBlock } from "@/blocks/Code/config";
import { Content } from "@/blocks/Content/config";
import { CustomHeroBlock } from "@/blocks/CustomHero/config";
import { FeaturesBlock } from "@/blocks/Features/config";
import { FormBlock } from "@/blocks/Form/config";
import { NewsletterBlock } from "@/blocks/Newsletter/config";
import { PricingTableBlock } from "@/blocks/PricingTable/config";
import { ProductsGalleryBlock } from "@/blocks/ProductBlocks/ProductsGallery/config";
import { QuoteBlock } from "@/blocks/QuoteBlock/config";
import { SocialProofBlock } from "@/blocks/SocialProof/config";

import { lexicalSharedBlocks } from "@/lib/lexical/lexicalSharedBlocks";

const contentTabField: TabsField["tabs"][number] = {
	label: "Content",
	name: "content",
	fields: [
		{
			name: "layout",
			type: "blocks",
			label: false,
			blocks: [
				CallToActionBlock,
				BannerBlock,
				AlertBlock,
				Content,
				CustomHeroBlock,
				ProductsGalleryBlock,
				CategoryGridBlock,
				CarouselBlock,
				FeaturesBlock,
				QuoteBlock,
				CodeBlock,
				NewsletterBlock,
				PricingTableBlock,
				SocialProofBlock,
				FormBlock,
				ArchiveBlock,
				...lexicalSharedBlocks(),
			],
			custom: [
				{
					name: "hero",
					type: "group",
				},
			],
			required: true,
			admin: {
				initCollapsed: true,
			},
		},
	],
};

export { contentTabField };
