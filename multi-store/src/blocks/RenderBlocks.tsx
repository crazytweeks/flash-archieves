import {
	AnimatedScrollHeroComponent,
	CallToActionComponent,
	CardGrid,
	CookieOverlayComponent,
	CounterBlockComponent,
	FaqBlockComponent,
	FeatureSectionComponent,
	GoogleMapComponent,
	HeroSection,
	IconFeatureCards,
	MarqueeComponent,
	MediaBlockComponent,
	OfferOverlay,
	PingPongHeroComponent,
	ProcessStepsBlockComponent,
	ServicesBlockComponent,
	StickyFeatureSectionComponent,
	TestimonialBlockComponent,
	TimelineBlockComponent,
} from "@repo/payload-blocks/components";
import { CallToActionBlock as SimpleCallToActionBlock } from "@/blocks/CallToAction/Component";
import { CarouselComponent } from "@/blocks/Carousel/Component";
import { CategoryGridComponent } from "@/blocks/CategoryGrid/Component";
import { CodeBlockComponent } from "@/blocks/Code/Component";
import { ContentBlock } from "@/blocks/Content/Component";
import { FeaturesBlockComponent } from "@/blocks/Features/Component";
import { MaintenanceBlockComponent } from "@/blocks/Maintenance/Component";
import { NewsletterComponent } from "@/blocks/Newsletter/Component";
import { OverlayBlockComponent } from "@/blocks/OverlayBlock/Component";
import { PricingTableComponent } from "@/blocks/PricingTable/Component";
import { ProductDetailsComponent } from "@/blocks/ProductBlocks/ProductDetails/Component";
import { ProductRichTextComponent } from "@/blocks/ProductBlocks/ProductRichText/Component";
import { ProductGalleryComponent } from "@/blocks/ProductBlocks/ProductsGallery/Component";
import { RelatedProductsComponent } from "@/blocks/ProductBlocks/RelatedProducts/Component";
import { QuoteBlockComponent } from "@/blocks/QuoteBlock/Component";
import ShopFiltersServer from "@/blocks/ShopBlocks/ShopFilters/Server";
import { ShopHeroComponent } from "@/blocks/ShopBlocks/ShopHero/Component";
import { ShopProductGridComponent } from "@/blocks/ShopBlocks/ShopProductGrid/Component";
import { ShopSearchComponent } from "@/blocks/ShopBlocks/ShopSearch/Component";
import { TimerOverlayComponent } from "@/blocks/TimerOverlayBlock/Component";
import type { Page, Product, ShopGlobal } from "@/payload-types";
import { AIChatOverlayComponent } from "./AIChatOverlay";
import { AIChatOverlayModernComponent } from "./AIChatOverlayModern";
import { AlertBlockComponent } from "./AlertBlock/Component";
import { BannerBlockComponent } from "./Banner/Component";
import { BannerBlock } from "./Banner/config";
import { CustomHeroComponent } from "./CustomHero/Component";
import { FormBlock } from "./Form/Component";
import { ProductsGalleryBlock } from "./ProductBlocks/ProductsGallery/config";
import { QuoteBlock } from "./QuoteBlock/config";

const blockComponents = {
	pingPongHeroBlock: PingPongHeroComponent,
	mediaBlock: MediaBlockComponent,

	animatedScrollHero: AnimatedScrollHeroComponent,
	marqueeBlock: MarqueeComponent,
	featureSectionBlock: FeatureSectionComponent,
	testimonialBlock: TestimonialBlockComponent,
	heroSectionBlock: HeroSection,
	cardGridBlock: CardGrid,
	iconFeatureCards: IconFeatureCards,
	processStepsBlock: ProcessStepsBlockComponent,
	faqBlock: FaqBlockComponent,
	timeBlock: TimelineBlockComponent,

	googleMapBlock: GoogleMapComponent,
	counterBlock: CounterBlockComponent,
	callToActionBlock: CallToActionComponent,

	offerOverlayBlock: OfferOverlay,
	cookieOverlayBlock: CookieOverlayComponent,
	servicesBlock: ServicesBlockComponent,
	stickyFeatureSection: StickyFeatureSectionComponent,

	cta: SimpleCallToActionBlock, // Local multi-store CTA block
	content: ContentBlock,
	customHero: CustomHeroComponent,
	[BannerBlock.slug]: BannerBlockComponent,

	"shop-hero": ShopHeroComponent,
	"shop-product-grid": ShopProductGridComponent,
	"shop-search": ShopSearchComponent,
	"shop-filters": ShopFiltersServer,
	"product-details": ProductDetailsComponent,
	[ProductsGalleryBlock.slug]: ProductGalleryComponent,
	"product-rich-text": ProductRichTextComponent,
	"related-products": RelatedProductsComponent,
	carousel: CarouselComponent,
	features: FeaturesBlockComponent,
	"category-grid": CategoryGridComponent,
	[QuoteBlock.slug]: QuoteBlockComponent,
	code: CodeBlockComponent,
	formBlock: FormBlock,
	newsletter: NewsletterComponent,
	overlay: OverlayBlockComponent,
	"pricing-table": PricingTableComponent,
	maintenance: MaintenanceBlockComponent,
	"timer-overlay": TimerOverlayComponent,

	alert: AlertBlockComponent,
	aiChatOverlay: AIChatOverlayComponent,
	aiChatOverlayModern: AIChatOverlayModernComponent,
	// Shared blocks from mugilu demo
} as const;

type BlocksType =
	| Page["content"]["layout"][0][]
	| ShopGlobal["shopHome"]["layout"];

export const RenderBlocks: React.FC<{
	blocks: BlocksType;
	tenantSlug?: string;
	searchParams?: Record<string, string | string[] | undefined>;
	// optional product context for product pages
	product?: Product;
	relatedProducts?: Product[];
}> = (props) => {
	const { blocks, tenantSlug, searchParams, product, relatedProducts } = props;

	const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0;

	if (hasBlocks) {
		return (
			<div>
				{blocks.map((block) => {
					const { blockType } = block;
					const blockId = `block-type-${blockType}`;

					if (blockType && blockType in blockComponents) {
						const Block =
							blockComponents[blockType as keyof typeof blockComponents];

						if (Block) {
							// Prepare props for shop blocks
							const blockProps = {
								disableInnerContainer: true,
								...block,
								...(tenantSlug && { tenantSlug }),
								...(searchParams && { searchParams }),
								...(product && { product }),
								...(relatedProducts && { products: relatedProducts }),
							};

							return (
								<div
									key={blockId}
									className={block.blockName?.includes("hide") ? "hidden" : ""}
								>
									{/* @ts-ignore - block component props vary by block type */}
									<Block {...blockProps} />
								</div>
							);
						} else {
							return (
								<div key={`invalid-block-${blockId}`} className="text-red-500">
									Invalid block component for type: {blockType}
								</div>
							);
						}
					}

					return (
						<div key={`unsupported-${blockId}`} className="text-red-500">
							Unsupported block type: {blockType}
						</div>
					);
				})}
			</div>
		);
	}

	return <div className="text-center text-gray-500">No blocks to display.</div>;
};
