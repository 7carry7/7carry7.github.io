import { getCollection, type CollectionKey } from 'astro:content';

export async function publishedEntries<C extends CollectionKey>(collection: C) {
  const entries = await getCollection(collection, ({ data }) => !data.draft);
  return entries.sort((first, second) => second.data.date.localeCompare(first.data.date));
}
