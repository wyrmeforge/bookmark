import { Section } from "@/shared/ui/section";
import { Skeleton } from "@/shared/ui/skeleton";
import type { IFeedItem } from "../api/use-home-feed";
import { FeedCard } from "./feed-card";

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f", "g"];

interface FeedRowProps {
  isLoading: boolean;
  items: IFeedItem[];
  title: string;
}

export const FeedRow = ({ title, items, isLoading }: FeedRowProps) => (
  <Section title={title}>
    <ul className="scrollbar-fancy -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
      {isLoading
        ? SKELETON_KEYS.map((key) => (
            <li className="w-36 shrink-0 md:w-44" key={key}>
              <Skeleton className="aspect-[2/3] w-full rounded-none" />
            </li>
          ))
        : items.map((item) => <FeedCard key={item.id} {...item} />)}
    </ul>
  </Section>
);
