import type { Block } from "@/lib/catalog";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Info } from "lucide-react";

const callout = {
  info: { border: "border-ember-600", Icon: Info, color: "text-ember-700" },
  success: { border: "border-saffron-500", Icon: CheckCircle2, color: "text-saffron-600" },
  warning: { border: "border-ember-600", Icon: AlertTriangle, color: "text-ember-700" },
} as const;

export function Blocks({ blocks, preview = false }: { blocks: Block[]; preview?: boolean }) {
  return (
    <div className="space-y-10">
      {blocks.map((block, index) => (
        <BlockView preview={preview} key={`${block.type}-${index}`} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block, preview }: { block: Block; preview: boolean }) {
  switch (block.type) {
    case "prose":
      return <p className="whitespace-pre-wrap text-lg text-ink-900">{block.text}</p>;
    case "heading":
      return block.level === 2 ? (
        <h2 className="mt-4 text-balance text-3xl text-ink-950">{block.text}</h2>
      ) : (
        <h3 className="mt-4 text-balance text-2xl text-ink-950">{block.text}</h3>
      );
    case "callout": {
      const style = callout[block.tone];
      const { Icon } = style;
      return (
        <aside className={`flex gap-4 rounded-r-md border-l-4 bg-paper-50 p-6 ${style.border}`}>
          <Icon aria-hidden="true" size={20} className={`${style.color} mt-1 shrink-0`} />
          <div>
            <p className="font-semibold text-ink-900">{block.title}</p>
            <p className="mt-1 text-muted">{block.body}</p>
          </div>
        </aside>
      );
    }
    case "linkGrid":
      return (
        <ul className="grid gap-4 sm:grid-cols-2">
          {block.items.map((item, index) => {
            const external = /^https?:\/\//i.test(item.href);
            return (
              <li key={`${item.href}-${index}`}>
                <a
                  href={preview ? undefined : item.href}
                  className="group flex h-full items-start justify-between gap-4 rounded-xl border border-paper-200 bg-paper-50 p-5 hover:border-ember-600"
                  {...(external ? { rel: "noreferrer", target: "_blank" } : {})}
                >
                  <div>
                    <p className="font-semibold text-ink-950 group-hover:text-ember-700 group-hover:underline underline-offset-4">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-1 text-sm text-muted">{item.description}</p>
                    )}
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    size={18}
                    className="shrink-0 text-ember-700 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      );
    case "media":
      return (
        <figure className="space-y-3">
          <img
            src={block.src}
            alt={block.alt}
            loading="lazy"
            decoding="async"
            className="w-full rounded-xl"
          />
          {block.caption && <figcaption className="text-sm text-muted">{block.caption}</figcaption>}
        </figure>
      );
  }
}
