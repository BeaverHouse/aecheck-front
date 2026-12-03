import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import CharacterAvatar from "../atoms/character/Avatar";
import SingleToggleButtonGroup from "../atoms/SingleToggleButtonGroup";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useModalStore from "../../store/useModalStore";
import { ModalType } from "../../constants/enum";
import { isUpdatedInWeeks } from "../../util/func";

/** A portrait that opens its details, then a name over the keys that set it. */
export function CheckEntry({
  info,
  label,
  children,
}: {
  info: CharacterSummary;
  label: ReactNode;
  children: ReactNode;
}) {
  const setModal = useModalStore((state) => state.setModal);
  return (
    <div className="ae-entry">
      <CharacterAvatar
        info={info}
        disableShadow
        onClick={() => setModal(ModalType.character, info.id)}
      />
      <div className="ae-group">
        <h2 className="ae-label">{label}</h2>
        <div className="ae-bar">{children}</div>
      </div>
    </div>
  );
}

/** An entry's keys, or a select in their place where the row is too narrow to hold them. */
export function EntryChoice<T extends number>({
  name,
  options,
  value,
  onChange,
  getText,
  getLabel = getText,
}: {
  name: string;
  options: T[];
  value: T;
  onChange: (value: T) => void;
  getText: (option: T) => string;
  getLabel?: (option: T) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const measure = () => {
    const keys = box.current?.firstElementChild;
    if (box.current && keys) {
      setNarrow(keys.scrollWidth > box.current.clientWidth);
    }
  };

  // Labels change with the language, so the keys are measured after every render.
  useLayoutEffect(measure);
  useEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      className="ae-entry-choice"
      data-narrow={narrow ? "" : undefined}
    >
      <SingleToggleButtonGroup
        options={options}
        value={value}
        onChange={onChange}
        getLabel={getLabel}
      />
      <Select
        value={String(value)}
        onValueChange={(option) => onChange(Number(option) as T)}
      >
        <SelectTrigger aria-label={name}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {getText(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** The entries in view, the recently updated first, as the check tab parts its portraits. */
export function CheckEntries({
  characters,
  entry,
}: {
  characters: CharacterSummary[];
  entry: (info: CharacterSummary) => ReactNode;
}) {
  const { t } = useTranslation();
  const isRecent = (char: CharacterSummary) =>
    isUpdatedInWeeks(char.updateDate || char.lastUpdated);
  const parts = [
    { title: t("check.recent"), members: characters.filter(isRecent) },
    {
      title: t("filter.all"),
      members: characters.filter((char) => !isRecent(char)),
    },
  ].filter((part) => part.members.length > 0);

  return parts.map((part, index) => (
    <Fragment key={part.title}>
      <h2 className="ae-label ae-part">
        {part.title}
        {index === 0 && <span className="ae-dim">{t("check.entryNote")}</span>}
      </h2>
      <div className="ae-entries">
        {part.members.map((char) => (
          <Fragment key={char.id}>{entry(char)}</Fragment>
        ))}
      </div>
    </Fragment>
  ));
}
