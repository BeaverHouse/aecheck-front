import type { ReactNode } from "react";

/** A selector's name and value, stacked over its list's rows out of sight so the key is as wide as the widest. */
function SelectValueStack({
  title,
  rows,
  children,
}: {
  title: string;
  rows: string[];
  children: ReactNode;
}) {
  return (
    <span className="ae-value">
      <span>
        <span className="ae-dim">{title}</span>
        {children}
      </span>
      {rows.map((row) => (
        <span key={row} aria-hidden="true">
          {row}
        </span>
      ))}
    </span>
  );
}

export default SelectValueStack;
