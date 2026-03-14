/** Individual segment of a post body */
export type BodySegment =
  | { type: 'text'; value: string }
  | { type: 'mention'; value: string; metadata: { userName: string; userNameTag: string } }
  | { type: 'link'; value: string; metadata: { href: string } }
  | { type: 'emoji'; value: string }
  | { type: 'return' };

/** Summary of a user (embedded in posts, leaderboard, etc.) */
export interface UserSummary {
  profileImageUrl: string;
  userName: string;
  userNameTag: string;
  displayName: string;
  isPreOrdered: boolean;
  userType: 'GENERAL' | 'OFFICIAL' | string;
  isCexListed: boolean;
  bondingCurveProgress: string;
  priceFluctuationRange: string;
}

/** Social engagement metadata for a post */
export interface SocialMeta {
  likeCount: number;
  repostCount: number;
  replyCount: number;
  viewCount: number;
  liked: boolean;
  isFollow: boolean;
  isRePosted: boolean;
}

/** Post metadata (creator, timestamps, thread info) */
export interface PostMeta {
  creator: UserSummary;
  createdAt: string;
  updatedAt: string;
  prevId: number | null;
  parentId: number | null;
}

/** A single post */
export interface Post {
  id: number;
  value: string;
  body: BodySegment[];
  imageSrc: string[];
  contentType: 'POST' | string;
  repostedBy: unknown | null;
  threads: {
    upperThread: Post[];
    lowerThread: Post[];
  };
  socialMeta: SocialMeta;
  postMeta: PostMeta;
}

/** Data required to create a new post */
export interface CreatePostData {
  body: BodySegment[];
  parentId?: number | null;
  prevId?: number | null;
}

/** Options for fetching announcements */
export interface AnnouncementOptions {
  orderBy?: 'desc' | 'asc';
  filter?: 'active' | string;
}
