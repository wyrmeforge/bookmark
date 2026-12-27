import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScrollToTop } from "@/shared/ui/scroll-to-top";
import { AnimeDetails, getAnimeMeta } from "@/widgets/anime-details";

interface AnimePageProps {
  params: Promise<{ id: string }>;
}

/** The AniList id from the address, or nothing when it is not one. */
const parseId = (id: string) => {
  const anilistId = Number(id);
  return Number.isInteger(anilistId) && anilistId > 0 ? anilistId : undefined;
};

/** The tab and link previews carry the title's name, poster and description. */
export const generateMetadata = async ({
  params,
}: AnimePageProps): Promise<Metadata> => {
  const anilistId = parseId((await params).id);
  const meta = anilistId ? await getAnimeMeta(anilistId) : undefined;

  if (!meta) {
    return {
      title: "Аніме | YOOKOSO",
      description: "Сторінка тайтлу | YOOKOSO",
    };
  }

  return {
    title: `${meta.title} | YOOKOSO`,
    description: meta.description ?? `${meta.title} | YOOKOSO`,
    openGraph: {
      title: meta.title,
      description: meta.description,
      images: meta.image ? [meta.image] : undefined,
    },
  };
};

const AnimePage = async ({ params }: AnimePageProps) => {
  const anilistId = parseId((await params).id);

  if (!anilistId) {
    notFound();
  }

  return (
    // out of the layout's side padding, and on desktop up under the
    // see-through header: the banner fills the window from its top edge
    <div className="scrollbar-fancy -mx-2 min-h-0 flex-1 overflow-y-auto pb-24 md:-mx-20 md:-mt-24 md:pb-6">
      <AnimeDetails id={anilistId} key={anilistId} />
      <ScrollToTop />
    </div>
  );
};

export default AnimePage;
