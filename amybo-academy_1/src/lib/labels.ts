import type { Dictionary } from "@/i18n/dictionaries/en";
import type { VideoLabels } from "@/components/video";

export function videoLabelsFor(dict: Dictionary): VideoLabels {
  return {
    play: dict.common.play,
    watchOnYouTube: dict.common.watchOnYouTube,
    publishedOn: dict.videos.publishedOn,
    emptyCategory: dict.videos.emptyCategory,
    categories: dict.videos.categories,
  };
}

export function filterLabelsFor(dict: Dictionary, searchLabel: string) {
  return {
    all: dict.common.all,
    search: searchLabel,
    placeholder: dict.common.searchPlaceholder,
    empty: dict.common.noResults,
    clear: dict.common.clearFilters,
    results: dict.common.results,
  };
}
