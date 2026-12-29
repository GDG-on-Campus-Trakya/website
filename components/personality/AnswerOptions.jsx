import { Check } from "lucide-react";

const TILES = [
  "bg-mark-red text-brand-ink",
  "bg-mark-blue text-brand-ink",
  "bg-mark-yellow text-ink",
  "bg-mark-green text-brand-ink",
];

export default function AnswerOptions({ options, chosen, choose, compact = false }) {
  return (
    <div role="group" aria-labelledby="question-title" className={compact ? "mt-5 grid gap-2 min-[540px]:grid-cols-2" : "mt-8 grid gap-3 md:grid-cols-2"}>
      {options.map((option, index) => {
        const selected = chosen === index;
        return (
          <button
            key={index}
            type="button"
            aria-pressed={selected}
            onClick={() => choose(index)}
            className={`flex min-w-0 items-stretch overflow-hidden rounded-lg text-left transition-colors duration-micro ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              compact ? "min-h-11 min-[540px]:min-h-20" : "min-h-[4.5rem]"
            } ${selected ? "bg-paper-3 ring-2 ring-inset ring-ink" : "bg-paper-2 hover:bg-paper-3"}`}
          >
            <span
              className={`flex shrink-0 items-center justify-center font-display font-extrabold ${compact ? "w-8 text-lg min-[540px]:w-10 min-[540px]:text-xl" : "w-14 text-2xl"} ${TILES[index % 4]}`}
              aria-hidden="true"
            >
              {"ABCD"[index] || index + 1}
            </span>
            <span className={`flex min-w-0 flex-1 items-center font-semibold [overflow-wrap:anywhere] ${compact ? "px-2 py-1.5 text-sm leading-[1.3] min-[540px]:px-3 min-[540px]:py-2 min-[540px]:text-base min-[540px]:leading-snug" : "px-4 py-3 text-lg leading-snug"}`}>
              {option.text}
            </span>
            <span className={`flex shrink-0 items-center justify-center ${compact ? "w-5" : "w-10"}`} aria-hidden="true">
              {selected && <Check className={compact ? "size-4" : "size-5"} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
