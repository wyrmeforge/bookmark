import { Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

interface TrailerDialogProps {
  title: string;
  /** The trailer's YouTube id. */
  youtubeId: string;
}

/**
 * The trailer played here, in a window over the page. The player mounts only
 * while the window is open, so closing it stops the video.
 */
export const TrailerDialog = ({ title, youtubeId }: TrailerDialogProps) => (
  <Dialog>
    <DialogTrigger className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-sm backdrop-blur-sm transition-colors hover:border-white">
      <Play className="size-3.5 fill-current" />
      Трейлер
    </DialogTrigger>
    <DialogContent className="w-[calc(100vw-2rem)] max-w-5xl gap-0 overflow-hidden border-white/10 bg-black p-0">
      <DialogTitle className="sr-only">Трейлер: {title}</DialogTitle>
      <DialogDescription className="sr-only">Відео з YouTube</DialogDescription>
      <iframe
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="aspect-video w-full"
        // the player needs its scripts and cookies-free origin; links open new tabs
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`}
        title={`Трейлер: ${title}`}
      />
    </DialogContent>
  </Dialog>
);
