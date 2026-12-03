import React from "react";
import useCheckStore from "../../../store/useCheckStore";
import { createCharacterNameSorter, getInvenStatus } from "../../../util/func";
import useConfigStore from "../../../store/useConfigStore";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import {
  AECategories,
  AECharacterStyles,
  InvenStatus,
} from "../../../constants/enum";
import DownloadButton from "../../atoms/button/Download";
import { Report, ReportSections, reportId } from "../../molecules/Report";

const WhiteKeyAnalysis: React.FC<ReportProps> = ({
  allCharacters,
  title,
  menu,
}) => {
  const [ShowNotOwned, setShowNotOwned] = React.useState(false);
  const { inven } = useCheckStore();
  const { showRealName } = useConfigStore();
  const { t, i18n } = useTranslation();

  const baseCharacters = allCharacters
    .concat()
    .filter(
      (char) =>
        char.category === AECategories.encounter &&
        (char.style === AECharacterStyles.extra ||
          char.style === AECharacterStyles.another ||
          char.isAlter),
    )
    .sort(createCharacterNameSorter(t, i18n.language, showRealName));

  const firstOptions = baseCharacters.filter(
    (char) =>
      getInvenStatus(allCharacters, char, inven) === InvenStatus.ccRequired,
  );
  const secondOptions = baseCharacters.filter(
    (char) => getInvenStatus(allCharacters, char, inven) !== InvenStatus.owned,
  );
  const targetOptions = ShowNotOwned ? secondOptions : firstOptions;

  const sections = [
    {
      label: "frontend.analyze.oneyear",
      value: targetOptions.filter((info) =>
        dayjs().subtract(1, "year").isBefore(dayjs(info.updateDate!)),
      ),
    },
    {
      label: "alter.true",
      value: targetOptions.filter((char) => char.isAlter),
    },
    {
      label: "frontend.analyze.extra",
      value: targetOptions.filter(
        (char) => char.style === AECharacterStyles.extra,
      ),
    },
    {
      label: "frontend.analyze.another",
      value: targetOptions.filter(
        (char) => char.style === AECharacterStyles.another,
      ),
    },
  ];

  return (
    <>
      <div className="ae-bar">
        {menu}
        <div className="ae-actions">
          <DownloadButton tag={reportId} />
        </div>
        <div className="ae-options">
          <label className="ae-check">
            <input
              type="checkbox"
              checked={ShowNotOwned}
              onChange={(event) => setShowNotOwned(event.target.checked)}
            />
            {t("frontend.analyze.whitekey.option")}
          </label>
        </div>
      </div>
      <Report title={title}>
        <ReportSections sections={sections} />
      </Report>
    </>
  );
};

export default WhiteKeyAnalysis;
