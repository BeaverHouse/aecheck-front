import { Fragment, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import CharacterAvatar from "../atoms/character/Avatar";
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
