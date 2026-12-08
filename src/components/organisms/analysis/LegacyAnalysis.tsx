import React from "react";
import useCheckStore from "../../../store/useCheckStore";
import { getInvenStatus, getNumber } from "../../../util/func";
import { useTranslation } from "react-i18next";
import {
  AECategories,
  AECharacterStyles,
  InvenStatus,
} from "../../../constants/enum";
import { AEData } from "../../../constants";
import DownloadButton from "../../atoms/button/Download";
import SingleToggleButtonGroup from "../../atoms/SingleToggleButtonGroup";
import {
  Report,
  ReportPart,
  SectionTitle,
  reportId,
} from "../../molecules/Report";
import styles from "../../molecules/Report.module.css";

const cdnURL = process.env.NEXT_PUBLIC_CDN_URL;

const LegacyAnalysis: React.FC<ReportProps> = ({
  allCharacters,
  title,
  menu,
}) => {
  const [WeaponSort, setWeaponSort] = React.useState(false);
  const [closedSections, setClosedSections] = React.useState<string[]>([]);
  const { inven } = useCheckStore();
  const { t } = useTranslation();

  const baseCharacters = allCharacters
    .concat()
    .filter((char) => getNumber(char) < 1000)
    .sort((a, b) => a.id.localeCompare(b.id));

  const notOwned = baseCharacters.filter(
    (char, idx) =>
      getInvenStatus(allCharacters, char, inven) === InvenStatus.notOwned &&
      !allCharacters
        .slice(0, idx)
        .map((c) => c.code)
        .includes(char.code),
  );

  const onlyFour = baseCharacters.filter(
    (char) =>
      getInvenStatus(allCharacters, char, inven) === InvenStatus.owned &&
      char.style === AECharacterStyles.four &&
      allCharacters.filter(
        (c) => c.code === char.code && inven.includes(getNumber(c)),
      ).length === 1,
  );

  const ccAvailable = baseCharacters.filter(
    (char) =>
      getInvenStatus(allCharacters, char, inven) === InvenStatus.ccRequired,
  );

  const owned = baseCharacters.filter(
    (char) =>
      getInvenStatus(allCharacters, char, inven) === InvenStatus.owned &&
      char.style !== AECharacterStyles.four,
  );

  const byCategory = (characters: CharacterSummary[]) =>
    Object.values(AECategories).map((category) => (
      <ReportPart
        key={category}
        name={t(`frontend.category.${category.toLowerCase()}`)}
        characters={characters.filter((char) => char.category === category)}
      />
    ));

  const sections = [
    {
      id: "not-owned",
      title: t("frontend.analyze.legacy.notowned"),
      characters: notOwned,
      parts: byCategory(notOwned),
    },
    {
      id: "four-star",
      title: t("frontend.analyze.legacy.onlyfour"),
      characters: onlyFour,
      parts: byCategory(onlyFour),
    },
    {
      id: "class-change",
      title: t("frontend.analyze.legacy.classchange"),
      characters: ccAvailable,
      parts: Object.values(AECharacterStyles)
        .filter((style) => style !== AECharacterStyles.four)
        .map((style) => (
          <ReportPart
            key={style}
            name={style}
            characters={ccAvailable.filter((char) => char.style === style)}
          />
        )),
    },
    {
      id: "owned",
      title: t("frontend.analyze.legacy.owned"),
      characters: owned,
      parts: (WeaponSort ? AEData.weaponTags : AEData.elementTags).map(
        (tag) => (
          <ReportPart
            key={tag}
            name={
              <>
                <img
                  crossOrigin="anonymous"
                  src={`${cdnURL}/icon/${tag}.png`}
                  alt=""
                  className="ae-icon"
                />
                {t(tag)}
              </>
            }
            characters={owned.filter((char) =>
              char.personalityIds.includes(tag),
            )}
          />
        ),
      ),
    },
  ].filter((section) => section.characters.length > 0);

  return (
    <>
      <div className="ae-bar">
        {menu}
        <div className="ae-actions">
          <DownloadButton tag={reportId} />
        </div>
        <div className="ae-options">
          <SingleToggleButtonGroup
            options={[false, true]}
            value={WeaponSort}
            onChange={setWeaponSort}
            getLabel={(weapon) =>
              t(
                `frontend.analyze.legacy.${weapon ? "sortweapon" : "sortelement"}`,
              )
            }
          />
        </div>
      </div>
      <Report title={title}>
        <div className={`ae-stats ${styles.summary}`}>
          {[...sections].reverse().map((section) => (
            <div
              key={section.title}
              className={`ae-stat ${closedSections.includes(section.id) ? styles.excluded : ""}`}
            >
              <b>{section.characters.length}</b>
              {section.title}
            </div>
          ))}
        </div>
        {sections.map((section) => (
          <React.Fragment key={section.id}>
            <SectionTitle
              title={section.title}
              count={section.characters.length}
              disclosure={{
                open: !closedSections.includes(section.id),
                controls: `analysis-${section.id}`,
                toggle: () =>
                  setClosedSections((closed) =>
                    closed.includes(section.id)
                      ? closed.filter((id) => id !== section.id)
                      : [...closed, section.id],
                  ),
              }}
            />
            <div
              id={`analysis-${section.id}`}
              className={styles.panel}
              hidden={closedSections.includes(section.id)}
            >
              {section.parts}
            </div>
          </React.Fragment>
        ))}
      </Report>
    </>
  );
};

export default LegacyAnalysis;
