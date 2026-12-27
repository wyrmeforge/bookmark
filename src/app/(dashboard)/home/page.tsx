import type { Metadata } from "next";
import { ScrollToTop } from "@/shared/ui/scroll-to-top";
import { HomeFeed } from "@/widgets/home-feed";

export const metadata: Metadata = {
  title: "Головна | YOOKOSO",
  description: "Головна сторінка | YOOKOSO",
};

const HomePage = () => (
  <div className="scrollbar-fancy min-h-0 flex-1 overflow-y-auto pt-4 pb-24 md:pb-6">
    <HomeFeed />
    <ScrollToTop />
  </div>
);

export default HomePage;
