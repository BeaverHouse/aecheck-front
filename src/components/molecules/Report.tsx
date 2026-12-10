import { Fragment, useId, useState, type ReactNode } from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp } from "lucide-react";
import CharacterAvatar from "../atoms/character/Avatar";
import useModalStore from "../../store/useModalStore";
import { ModalType } from "../../constants/enum";
import styles from "./Report.module.css";

export const reportId = "ae-report";

/** An analysis as a sheet that names and dates itself and signs itself; the image it saves is this sheet. */
export function Report({
  title,
  wide,
  children,
}: {
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <article
      id={reportId}
      className="ae-report"
      data-wide={wide ? "" : undefined}
    >
      <header className={`ae-band ${styles.band}`}>
        <span className="ae-label">
          <i className="ae-cat" />
          AE Check
        </span>
        <b className={`ae-brand ${styles.brand}`}>{title}</b>
        <span className="ae-label">{dayjs().format("YYYY-MM-DD")}</span>
      </header>
      {children}
      <footer className="ae-sign">
        <i className="ae-cat" />
        Generated from AE Check (aecheck.com)
      </footer>
    </article>
  );
}

/** Portraits that open their details, as many to a row as the sheet holds. */
export function Portraits({
  characters,
  disableGray = true,
}: {
  characters: CharacterSummary[];
  disableGray?: boolean;
}) {
  const setModal = useModalStore((state) => state.setModal);
  return (
    <div className="ae-tiles">
      {characters.map((c) => (
        <CharacterAvatar
          key={c.id}
          info={c}
          disableShadow={false}
          disableGray={disableGray}
          onClick={() => setModal(ModalType.character, c.id)}
        />
      ))}
    </div>
  );
}

/** A section's name between the game's diamond rules, with how many it holds. */
export function SectionTitle({
  title,
  count,
  disclosure,
}: {
  title: string;
  count: number;
  disclosure?: {
    open: boolean;
    controls: string;
    toggle: () => void;
  };
}) {
  const { t } = useTranslation();
  const label = (
    <>
      <span>{title}</span>
      <span className="ae-dim">{count}</span>
    </>
  );
  return (
    <h2
      className={
        disclosure
          ? `${styles.collapsible} ${disclosure.open ? "" : styles.excluded}`
          : "ae-title"
      }
    >
      {disclosure ? (
        <button
          type="button"
          className={styles.trigger}
          aria-expanded={disclosure.open}
          aria-controls={disclosure.controls}
          title={t(disclosure.open ? "report.collapse" : "report.expand")}
          onClick={disclosure.toggle}
        >
          <span className={`ae-title ${styles.label}`}>{label}</span>
          <span
            className={`ae-key ae-key-square ${styles.action}`}
            data-lit={disclosure.open ? undefined : ""}
          >
            {disclosure.open ? (
              <ChevronUp aria-hidden="true" />
            ) : (
              <ChevronDown aria-hidden="true" />
            )}
            <span className="sr-only">
              {t(disclosure.open ? "report.collapse" : "report.expand")}
            </span>
          </span>
        </button>
      ) : (
        label
      )}
    </h2>
  );
}

/** Sections that may share portraits, each its title and its portraits; a cat's smile when none is left. */
export function ReportSections({
  sections,
  summary = false,
}: {
  sections: { label: string; value: CharacterSummary[]; content?: ReactNode }[];
  summary?: boolean;
}) {
  const { t } = useTranslation();
  const id = useId();
  const [closedSections, setClosedSections] = useState<string[]>([]);
  const filled = sections.filter((section) => section.value.length > 0);
  if (filled.length === 0)
    return (
      <div className="grid justify-items-center gap-4 py-10">
        <img src="/happy.png" alt="" className="max-w-[200px]" />
        <h2 className="ae-heading">{t("frontend.analyze.whitekey.empty")}</h2>
      </div>
    );
  return (
    <>
      {summary && (
        <div className={`ae-stats ${styles.summary}`}>
          {[...filled].reverse().map((section) => (
            <div
              key={section.label}
              className={`ae-stat ${closedSections.includes(section.label) ? styles.excluded : ""}`}
            >
              <b>{section.value.length}</b>
              {t(section.label)}
            </div>
          ))}
        </div>
      )}
      {filled.map((section, index) => (
        <Fragment key={section.label}>
          <SectionTitle
            title={t(section.label)}
            count={section.value.length}
            disclosure={{
              open: !closedSections.includes(section.label),
              controls: `${id}-${index}`,
              toggle: () =>
                setClosedSections((closed) =>
                  closed.includes(section.label)
                    ? closed.filter((label) => label !== section.label)
                    : [...closed, section.label],
                ),
            }}
          />
          <div
            id={`${id}-${index}`}
            className={styles.panel}
            hidden={closedSections.includes(section.label)}
          >
            {section.content ?? <Portraits characters={section.value} />}
          </div>
        </Fragment>
      ))}
    </>
  );
}

/** A part of a section: its name on the diamond rule, its count, then its portraits. */
export function ReportPart({
  name,
  characters,
}: {
  name: ReactNode;
  characters: CharacterSummary[];
}) {
  if (characters.length === 0) return null;
  return (
    <>
      <h3 className="ae-label ae-part">
        {name}
        <span className="ae-dim">{characters.length}</span>
      </h3>
      <Portraits characters={characters} />
    </>
  );
}
