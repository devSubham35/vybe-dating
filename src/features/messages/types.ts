import type { SealedLiveQuery } from "@neon/realtime/client";
export type Live = {
  url: string;
  query: SealedLiveQuery<{ revision: number }>;
};
export type Chat = {
  typingAt: string | null;
  messages: {
    body: string;
    id: string;
    image: string | null;
    sender: string;
    readAt: string | null;
    createdAt: string;
  }[];
};
