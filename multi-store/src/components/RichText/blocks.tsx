import type {
	DefaultNodeTypes,
	SerializedBlockNode,
} from "@payloadcms/richtext-lexical";
import type { JSXConverters } from "@payloadcms/richtext-lexical/react";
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
import { AlertBlockComponent } from "@/blocks/AlertBlock/Component";
import { BannerBlockComponent } from "@/blocks/Banner/Component";
import { CallToActionBlock } from "@/blocks/CallToAction/Component";
import { CarouselComponent } from "@/blocks/Carousel/Component";
import { CodeBlockComponent } from "@/blocks/Code/Component";
import { FeaturesBlockComponent } from "@/blocks/Features/Component";
import {
	FormBlock as FormBlockComponent,
	type FormBlockType,
} from "@/blocks/Form/Component";
import type { Page } from "@/payload-types";

type PageContentBlocks = NonNullable<Page["content"]>["layout"][number];
type SerializedNodeType = SerializedBlockNode<PageContentBlocks>;

export type MyNodeTypes = DefaultNodeTypes | SerializedNodeType;
type BlockType = NonNullable<JSXConverters<MyNodeTypes>["blocks"]>;

const myBlocks: BlockType = {
	pingPongHeroBlock: ({ node }) => <PingPongHeroComponent {...node.fields} />,
	mediaBlock: ({ node }) => <MediaBlockComponent {...node.fields} />,

	animatedScrollHero: ({ node }) => (
		<AnimatedScrollHeroComponent {...node.fields} />
	),
	marqueeBlock: ({ node }) => <MarqueeComponent {...node.fields} />,
	featureSectionBlock: ({ node }) => (
		<FeatureSectionComponent {...node.fields} />
	),
	testimonialBlock: ({ node }) => (
		<TestimonialBlockComponent {...node.fields} />
	),
	heroSectionBlock: ({ node }) => <HeroSection {...node.fields} />,
	cardGridBlock: ({ node }) => <CardGrid {...node.fields} />,
	iconFeatureCards: ({ node }) => <IconFeatureCards {...node.fields} />,
	processStepsBlock: ({ node }) => (
		<ProcessStepsBlockComponent {...node.fields} />
	),
	faqBlock: ({ node }) => <FaqBlockComponent {...node.fields} />,
	timeBlock: ({ node }) => <TimelineBlockComponent {...node.fields} />,

	googleMapBlock: ({ node }) => <GoogleMapComponent {...node.fields} />,
	counterBlock: ({ node }) => <CounterBlockComponent {...node.fields} />,
	callToActionBlock: ({ node }) => <CallToActionComponent {...node.fields} />,

	offerOverlayBlock: ({ node }) => <OfferOverlay {...node.fields} />,
	cookieOverlayBlock: ({ node }) => <CookieOverlayComponent {...node.fields} />,
	servicesBlock: ({ node }) => <ServicesBlockComponent {...node.fields} />,
	stickyFeatureSection: ({ node }) => (
		<StickyFeatureSectionComponent {...node.fields} />
	),

	bannerBlock: ({ node }) => <BannerBlockComponent {...node.fields} />,
	alert: ({ node }) => <AlertBlockComponent {...node.fields} />,
	cta: ({ node }) => <CallToActionBlock {...node.fields} />,
	features: ({ node }) => <FeaturesBlockComponent {...node.fields} />,
	carousel: ({ node }) => <CarouselComponent {...node.fields} />,
	code: ({ node }) => <CodeBlockComponent {...node.fields} />,
	formBlock: ({ node }) => {
		const form =
			typeof node.fields.form === "object" ? node.fields.form : undefined;

		if (!form) {
			return (
				<div className="text-xs text-warning-600">
					Err: Form block not implemented in server side rendering
				</div>
			);
		}
		return (
			<FormBlockComponent
				{...node.fields}
				enableIntro={node.fields.enableIntro ?? false}
				form={form as unknown as FormBlockType["form"]}
				introContent={node.fields.introContent ?? undefined}
			/>
		);
	},
};

export { myBlocks };
