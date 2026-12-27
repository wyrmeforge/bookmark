import type { Metadata } from "next";
import { ScrollToTop } from "@/shared/ui/scroll-to-top";
import { MediaList, MediaListFrame, MediaToolbar } from "@/widgets/media-list";

export const metadata: Metadata = {
  title: "Мої списки | YOOKOSO",
  description: "Мої списки | YOOKOSO",
};

const ListsPage = () => (
  <div className="mx-auto flex min-h-0 w-full flex-1 flex-col md:pt-4">
    <MediaListFrame>
      <MediaToolbar />
      <div
        className="scrollbar-fancy relative flex min-h-0 flex-1 flex-col overflow-y-auto"
        data-scroll-root
      >
        <MediaList />
        <ScrollToTop />
      </div>
    </MediaListFrame>
  </div>
);

export default ListsPage;
