import React from "react";
import useCheckStore from "../../../store/useCheckStore";
import { useTranslation } from "react-i18next";
import { getCharacterName, getNumber, getStep } from "../../../util/func";
import useConfigStore from "../../../store/useConfigStore";
import SingleToggleButtonGroup from "../../atoms/SingleToggleButtonGroup";
import { CheckEntry } from "../CheckEntries";

const CharacterStaralign: React.FC<CharacterSummary> = (info) => {
  const { inven, staralign, setStaralign } = useCheckStore();
  const { showRealName } = useConfigStore();
  const { t } = useTranslation();

  const id = getNumber(info);

  const changeStaralign = (step: number) => {
    const changedStaralign = step * 10000 + id;
    const newState = [
      ...staralign.filter((x) => x % 10000 !== id),
      changedStaralign,
    ].filter((x) => x >= 10000 && x < 40000);

    setStaralign(newState);
  };

  return (
    <CheckEntry info={info} label={getCharacterName(info, t, showRealName)}>
      {inven.includes(id) ? (
        <SingleToggleButtonGroup
          options={[0, 1, 2, 3]}
          value={getStep(id, staralign)}
          onChange={changeStaralign}
          getLabel={String}
        />
      ) : (
        <span className="ae-dim">{t(`frontend.status.not-owned`)}</span>
      )}
    </CheckEntry>
  );
};

export default CharacterStaralign;
