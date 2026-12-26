import type { Metadata } from "next";
import { MediaList, MediaToolbar } from "@/widgets/media-list";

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
