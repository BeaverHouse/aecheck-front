import React from "react";
import useCheckStore from "../../../store/useCheckStore";
import { useTranslation } from "react-i18next";
import { getNumber, getStep } from "../../../util/func";
import SingleToggleButtonGroup from "../../atoms/SingleToggleButtonGroup";
import { CheckEntry } from "../CheckEntries";

const CharacterGrasta: React.FC<CharacterSummary> = (info) => {
  const { grasta, setGrasta } = useCheckStore();
  const { t } = useTranslation();

  const id = getNumber(info);

  const changeGrasta = (step: number) => {
    const changedGrasta = step * 10000 + id;
    const newState = [
      ...grasta.filter((x) => x % 10000 !== id),
      changedGrasta,
    ].filter((x) => x >= 10000 && x < 30000);

    setGrasta(newState);
  };

  return (
    <CheckEntry info={info} label={t(`book.${info.id}`)}>
      <SingleToggleButtonGroup
        options={[0, 1, 2]}
        value={getStep(id, grasta)}
        onChange={changeGrasta}
        getLabel={(step) => (
          <img
            src={`${process.env.NEXT_PUBLIC_CDN_URL}/icon/grasta${step}.png`}
            alt={t(`grasta.${step}`)}
            title={t(`grasta.${step}`)}
            className="size-7"
          />
        )}
      />
    </CheckEntry>
  );
};

export default CharacterGrasta;
