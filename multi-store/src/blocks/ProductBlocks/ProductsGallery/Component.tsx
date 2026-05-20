import { fetchProductsFromPayload } from "@/blocks/ProductBlocks/ProductsGallery/fetchProducts";
import type { ProductsGalleryBlockProps } from "@/payload-types";
import {
	CarouselVariant,
	CompactVariant,
	GridVariant,
	ListVariant,
	MasonryVariant,
	ShowcaseVariant,
	SliderVariant,
} from "./variants";

export const ProductGalleryComponent: React.FC<
	{
		disableInnerContainer?: boolean;
		tenantSlug: string;
	} & ProductsGalleryBlockProps
> = async (props) => {
	const {
		title,
		subtitle,
		columns = 3,
		showCategory,
		disableInnerContainer,
		variant = "grid",
		productCardDesign = "default",
		showAddToCartButton,
		showViewDetailsButton,
		align = "left",
		padding,
		margin,
		// showRating, --- IGNORE --- Not implemented ratings yet
	} = props;

	// Fetch products based on the filter
	const products = await fetchProductsFromPayload(props);

	if (!products?.length) {
		return (
			<section
				className={
					disableInnerContainer ? "mx-auto px-4" : "container mx-auto px-4"
				}
			>
				<div className="text-center py-12">
					<p className="text-muted-foreground">
						No products found matching the criteria.
					</p>
				</div>
			</section>
		);
	}

	// Generate padding classes
	const getPaddingClass = (size?: string | null) => {
		switch (size) {
			case "small":
				return "4";
			case "medium":
				return "8";
			case "large":
				return "12";
			case "xlarge":
				return "16";
			case "none":
				return "0";
			default:
				return "6";
		}
	};

	// Generate margin classes
	const getMarginClass = (size?: string | null) => {
		switch (size) {
			case "small":
				return "4";
			case "medium":
				return "8";
			case "large":
				return "12";
			case "xlarge":
				return "16";
			case "none":
				return "0";
			default:
				return "6";
		}
	};

	const paddingTop = getPaddingClass(padding?.top);
	const paddingBottom = getPaddingClass(padding?.bottom);
	const marginTop = getMarginClass(margin?.top);
	const marginBottom = getMarginClass(margin?.bottom);

	// Text alignment classes
	const alignmentClass = {
		left: "text-left",
		center: "text-center",
		right: "text-right",
	}[align || "left"];

	const variantProps = {
		products,
		tenantSlug: props.tenantSlug,
		columns,
		showCategory,
		showAddToCartButton,
		showViewDetailsButton,
		productCardDesign,
	};

	// Render the appropriate variant component
	const renderVariant = () => {
		switch (variant) {
			case "list":
				return <ListVariant {...variantProps} />;
			case "carousel":
				return <CarouselVariant {...variantProps} />;
			case "masonry":
				return <MasonryVariant {...variantProps} />;
			case "slider":
				return <SliderVariant {...variantProps} />;
			case "compact":
				return <CompactVariant {...variantProps} />;
			case "showcase":
				return <ShowcaseVariant {...variantProps} />;
			case "grid":
			default:
				return <GridVariant {...variantProps} />;
		}
	};

	return (
		<section
			className={[
				disableInnerContainer ? "mx-auto px-4" : "container mx-auto px-4",
				`pt-${paddingTop}`,
				`pb-${paddingBottom}`,
				`mt-${marginTop}`,
				`mb-${marginBottom}`,
				"space-y-6",
			].join(" ")}
		>
			{(title || subtitle) && (
				<div className={`space-y-2 ${alignmentClass}`}>
					{title && <h2 className="text-3xl font-bold">{title}</h2>}
					{subtitle && (
						<p className="text-muted-foreground text-lg">{subtitle}</p>
					)}
				</div>
			)}

			<div className="products-gallery">{renderVariant()}</div>
		</section>
	);
};
