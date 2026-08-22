import type { ApiTagType } from "./baseApi";

export type EntityId = string | number;
export type CacheTag =
  | ApiTagType
  | {
      type: ApiTagType;
      id?: EntityId;
    };

const defaultQueryTags: CacheTag[] = ["LIST_API"];

export function resolveCacheTags(
  tags?: CacheTag[],
  fallback: CacheTag[] = defaultQueryTags,
) {
  return tags?.length ? tags : fallback;
}
