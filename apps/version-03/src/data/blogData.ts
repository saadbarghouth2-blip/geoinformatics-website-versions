import { BlogPost } from "../utils/blogMonograph";
import { BLOG_POSTS_PART_1 } from "./blogDataPart1";
import { BLOG_POSTS_PART_2 } from "./blogDataPart2";

export type { BlogPost };
export type {
  BlogMonograph,
  MonographLayoutType,
  MonographSpecItem,
  MonographSectionBlock,
  MonographPipelineStep,
  MonographComparisonTable,
  MonographDiagnosticRow,
  MonographCodeArtifact,
} from "../utils/blogMonograph";

export const BLOG_CATEGORIES = ["All", "Data", "Surveying", "BIM", "AI", "Automation"] as const;

export const BLOG_POSTS: BlogPost[] = [...BLOG_POSTS_PART_1, ...BLOG_POSTS_PART_2];
