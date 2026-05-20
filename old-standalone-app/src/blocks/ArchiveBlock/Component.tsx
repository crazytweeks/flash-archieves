import configPromise from '@payload-config';
import { getPayload } from 'payload';
import { CollectionArchive } from '@/components/payload/CollectionArchive';
import { PrimitiveRichText as RichText } from '@/components/payload/RichText/PrimitiveRichText';
import type { ArchiveBlock as ArchiveBlockProps, Post } from '@/payload-types';

export const ArchiveBlock: React.FC<
  ArchiveBlockProps & {
    id?: string;
  }
> = async (props) => {
  const { id, categories, introContent, limit: limitFromProps, populateBy, selectedDocs } = props;

  const limit = limitFromProps || 3;

  let posts: Post[] = [];

  if (populateBy === 'collection') {
    const payload = await getPayload({ config: configPromise });

    const flattenedCategories = categories?.map((category, index) => {
      // biome-ignore lint/suspicious/noArrayIndexKey: index is not used for rendering but for mapping
      if (typeof category === 'object') return category.id;
      else return category;
    });

    const fetchedPosts = await payload.find({
      collection: 'posts',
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
          if (typeof post.value === 'object') return post.value;
          else return undefined;
        })
        .filter((post) => post !== undefined);

      posts = filteredSelectedPosts;
    }
  }

  return (
    <div className="my-16" id={`block-${id}`}>
      {introContent && (
        <div className="container mb-16">
          <RichText className="ms-0 max-w-[48rem]" data={introContent} enableGutter={false} />
        </div>
      )}
      <CollectionArchive posts={posts} />
    </div>
  );
};
