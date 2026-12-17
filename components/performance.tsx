import { getImageProps } from "next/image";

export function Performance({
  english,
  image,
}: { english: boolean; image?: { id: string; alt: string } }) {
  const { props } = getImageProps({
    src: image ? `/api/media/${image.id}.webp` : "/brand/performance.jpg",
    unoptimized: Boolean(image),
    fill: true,
    loading: "eager",
    fetchPriority: "high",
    sizes: "(min-width: 1024px) 520px, (min-width: 620px) 544px, 92vw",
    alt: image
      ? image.alt
      : english
        ? "Musicians in blue, yellow and red perform outdoors with a balafon."
        : "Des musiciens vêtus de bleu, de jaune et de rouge jouent en plein air avec un balafon.",
  });
  return (
    <div className="relative isolate mx-auto w-full max-w-[34rem]">
      <div
        aria-hidden="true"
        className="absolute -top-3 -right-2 -z-10 h-4/5 w-4/5 rounded-tr-[48%] border-t-2 border-r-2 border-saffron-600 md:-top-5 md:-right-4"
      />
      <div className="relative aspect-[1.3] overflow-hidden rounded-tr-[38%] rounded-bl-[26%] bg-ink-950 lg:aspect-[0.96]">
        <img {...props} alt={props.alt} className="object-cover object-[63%_center]" />
      </div>
      <svg
        viewBox="0 0 100 100"
        className="absolute bottom-[5%] -left-3 w-[19%] md:-left-6"
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="50" fill="var(--color-saffron-500)" />
        <g fill="none" stroke="var(--color-ink-950)" strokeWidth="2">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path
              key={a}
              transform={`rotate(${a} 50 50)`}
              d="M50 9 60 29 50 43 40 29Z M50 19 54 28 50 34 46 28Z"
            />
          ))}
        </g>
        <circle cx="50" cy="50" r="5" fill="var(--color-ink-950)" />
      </svg>
    </div>
  );
}
