import RichText from "@/components/RichText";
import { getPayload } from "@/lib/payload";
import type { ArchiveBlockProps, Post } from "@/payload-types";

export const ArchiveBlockComponent: React.FC<
	ArchiveBlockProps & {
		id?: string;
	}
> = async (props) => {
	const {
		id,
		categories,
		introContent,
		limit: limitFromProps,
		populateBy,
		selectedDocs,
	} = props;

	const limit = limitFromProps || 3;

	let posts: Post[] = [];

	if (populateBy === "collection") {
		const payload = await getPayload();

		const flattenedCategories = categories?.map((category) => {
			if (typeof category === "object") return category.id;
			else return category;
		});

		const fetchedPosts = await payload.find({
			collection: "posts",
			depth: 1,
			limit,
			...(flattenedCategories && flattenedCategories.length > 0
				? {
						where: {
							categories: {
								in: flattenedCategories,
							},
						},
					}
				: {}),
		});

		posts = fetchedPosts.docs;
	} else {
		if (selectedDocs?.length) {
			const filteredSelectedPosts = selectedDocs
				.map((post) => {
					if (typeof post.value === "object") return post.value;

					return null;
				})
				.filter((post) => post?.id) as Post[];

			posts = filteredSelectedPosts;
		}
	}

	return (
		<div className="my-16" id={`block-${id}`}>
			{introContent && (
				<div className="container mb-16">
					<RichText
						className="ml-0 max-w-[48rem]"
						data={introContent}
						enableGutter={false}
					/>
				</div>
			)}

			<div className="container">
				{posts.map((post) => (
					<div key={post.id} className="mb-8">
						<h5>{post.title || post.id}</h5>

						<pre>{JSON.stringify(post, null, 2)}</pre>
					</div>
				))}
			</div>
		</div>
	);
};
