import { getMediaCollections } from "./actions";
import MediaLibrary from "./MediaLibrary";

const MediaManager = async () => {
	// Fetch initial media collections
	const collections = await getMediaCollections(1);

	return <MediaLibrary initialCollections={collections} initialPage={1} />;
};

export default MediaManager;
