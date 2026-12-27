export interface HistoryItem {
  bvid: string;
  title: string;
  cover: string;
  business: "archive" | "pgc" | "article" | "article-list" | "live" | "cheese";
  view_at: number;
  id: string | number;
  cid?: string | number | null;
  author_name: string;
  author_mid: number;
  uri?: string | null;
  progress?: number | null;
  duration?: number | null;
  is_fav?: boolean | null;
}

export interface DBConfig {
  name: string;
  version: number;
  stores: {
    history: {
      keyPath: string;
      indexes: string[];
    };
  };
}

export interface SyncResponse {
  code: number;
  message: string;
  data: {
    list: HistoryItem[];
    has_more: boolean;
  };
}
