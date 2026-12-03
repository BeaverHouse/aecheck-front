import React from "react";
import { cn } from "@/lib/utils";

interface SingleToggleButtonGroupProps<T> {
  options: T[];
  value: T;
  onChange: (value: T) => void;
  getLabel: (option: T) => string | React.ReactNode;
  className?: string;
}

function SingleToggleButtonGroup<T extends string | number | boolean>({
  options,
  value,
  onChange,
  getLabel,
  className,
}: SingleToggleButtonGroupProps<T>) {
  const group = React.useRef<HTMLDivElement>(null);

  // A choice too long for its row scrolls sideways; the chosen key stays in view.
  React.useEffect(() => {
    const choice = group.current;
    const lit = choice?.querySelector<HTMLElement>("[data-lit]");
    if (!choice || !lit) return;
    const start =
      lit.getBoundingClientRect().left -
      choice.getBoundingClientRect().left +
      choice.scrollLeft;
    choice.scrollLeft = Math.min(
      start,
      Math.max(choice.scrollLeft, start + lit.offsetWidth - choice.clientWidth),
    );
  }, [value]);

  return (
    <div ref={group} className={cn("ae-choice", className)} role="group">
      {options.map((option) => (
        <button
          key={String(option)}
          type="button"
          className="ae-key"
          data-lit={value === option ? "" : undefined}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {getLabel(option)}
        </button>
      ))}
    </div>
  );
}

export default SingleToggleButtonGroup;
