import type { Metadata } from "next";
import { MediaList } from "@/features/media-list/ui/media-list";
import { MediaToolbar } from "@/widgets/media-toolbar/ui/media-toolbar";

export const metadata: Metadata = {
  title: "Головна | YOOKOSO",
  description: "Головна сторінка | YOOKOSO",
};

const HomePage = () => (
  <div className="mx-auto flex h-full w-full flex-col">
    <MediaToolbar />
    <MediaList />
  </div>
);

export default HomePage;
