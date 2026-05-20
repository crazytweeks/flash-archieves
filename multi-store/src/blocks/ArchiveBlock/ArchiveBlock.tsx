import type { FC } from "react";
import type { Post } from "@/payload-types";

type Props = {
	posts: Post[] | null;
};

export const CollectionArchive: FC<Props> = ({ posts }) => {
	return (
		<div className={"container"}>
			<div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-y-4 gap-x-4 lg:gap-y-8 lg:gap-x-8 xl:gap-x-8">
				{posts?.map((result) => {
					return (
						<div className="col-span-4" key={`archive-post-${result.id}`}>
							{/* <Card className="h-full" doc={result} relationTo="posts" showCategories /> */}
							<div>
								<h4>
									This is a placeholder for post:{" "}
									{result.title || "Untitled Post"}
								</h4>
								<pre>{JSON.stringify(result, null, 2)}</pre>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};
