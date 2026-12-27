import Image from "next/image";

interface MediaPosterProps {
  alt: string;
  /** Load at once and before other images: a poster seen without scrolling. */
  isEager: boolean;
  src: string;
}

export const MediaPoster = ({ alt, src, isEager }: MediaPosterProps) => (
  <div className="absolute h-full w-full">
    <Image
      alt={alt}
      className="h-full rounded-none object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      fetchPriority={isEager ? "high" : "auto"}
      height={500}
      loading={isEager ? "eager" : "lazy"}
      // two cards a row on a phone, 300px wide cards from md up
      sizes="(max-width: 767px) 50vw, 300px"
      src={src}
      width={640}
    />
  </div>
);
