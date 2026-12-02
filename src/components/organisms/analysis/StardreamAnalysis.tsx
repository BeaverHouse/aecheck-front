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

const StardreamAnalysis: React.FC<ReportProps> = ({
  allCharacters,
  title,
  menu,
}) => {
  const [ShowRecentStyles, setShowRecentStyles] = React.useState(false);
  const [ShowSevenPiece, setShowSevenPiece] = React.useState(false);
  const { inven } = useCheckStore();
  const { showRealName } = useConfigStore();
  const { t, i18n } = useTranslation();

  const baseCharacters = allCharacters
    .concat()
    .filter(
      (char, idx) =>
        char.category === AECategories.encounter &&
        char.style !== AECharacterStyles.four &&
        (!ShowRecentStyles ||
          !allCharacters
            .slice(idx + 1)
            .map((c) => c.code)
            .includes(char.code)) &&
        (!ShowSevenPiece ||
          dayjs(char.updateDate!).day(1).add(3, "month").isBefore(dayjs())),
    )
    .sort(createCharacterNameSorter(t, i18n.language, showRealName));

  const firstOptions = baseCharacters.filter(
    (char) =>
      getInvenStatus(allCharacters, char, inven) === InvenStatus.notOwned,
  );
  const secondOptions = baseCharacters.filter(
    (char) =>
      getInvenStatus(allCharacters, char, inven) === InvenStatus.ccRequired,
  );

  const firstEnabled = firstOptions.length > 0;
  const targetOptions = firstEnabled ? firstOptions : secondOptions;

  const sections = [
    {
      label: "frontend.analyze.oneyear",
      value: targetOptions.filter((info) =>
        dayjs().subtract(1, "year").isBefore(dayjs(info.updateDate!)),
      ),
    },
    {
      label: "frontend.analyze.havebuddy",
      value: targetOptions.filter((char) => char.buddy),
    },
    {
      label: "frontend.filter.alter",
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
    {
      label: "frontend.analyze.normal",
      value: targetOptions.filter(
        (char) => char.style === AECharacterStyles.normal,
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
              checked={ShowRecentStyles}
              onChange={(event) => setShowRecentStyles(event.target.checked)}
            />
            {t("frontend.analyze.stardream.option")}
          </label>
          <label className="ae-check">
            <input
              type="checkbox"
              checked={ShowSevenPiece}
              onChange={(event) => setShowSevenPiece(event.target.checked)}
            />
            {t("frontend.analyze.stardream.seven")}
          </label>
        </div>
      </div>
      <Report title={title}>
        {!firstEnabled && targetOptions.length > 0 && (
          <div className="ae-dim">{t("frontend.analyze.stardream.level1")}</div>
        )}
        <ReportSections sections={sections} />
      </Report>
    </>
  );
};

export default StardreamAnalysis;
