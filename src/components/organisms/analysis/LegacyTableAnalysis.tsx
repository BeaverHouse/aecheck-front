import React, { type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { arrAllIncludes } from "../../../util/arrayUtil";
import { createCharacterNameSorter } from "../../../util/func";
import { AEData } from "../../../constants";
import { AECharacterStyles } from "../../../constants/enum";
import DownloadButton from "../../atoms/button/Download";
import useConfigStore from "../../../store/useConfigStore";
import {
  Portraits,
  Report,
  ReportSections,
  reportId,
} from "../../molecules/Report";

const cdnURL = process.env.NEXT_PUBLIC_CDN_URL;

function Axis({ tag, axis }: { tag: string; axis: string }) {
  return (
    <span className="ae-label" data-axis={axis}>
      <img
        crossOrigin="anonymous"
        src={`${cdnURL}/icon/${tag}.png`}
        alt={tag}
        className="ae-icon"
      />
    </span>
  );
}

const LegacyTableAnalysis: React.FC<ReportProps> = ({
  allCharacters,
  title,
  menu,
}) => {
  const { t, i18n } = useTranslation();
  const { showRealName } = useConfigStore();

  const baseCharacters = allCharacters
    .concat()
    .filter((character) => character.style !== AECharacterStyles.four)
    .sort(createCharacterNameSorter(t, i18n.language, showRealName));

  return (
    <>
      <div className="ae-bar">
        {menu}
        <div className="ae-actions">
          <DownloadButton tag={reportId} />
        </div>
      </div>
      <Report title={title} wide>
        <ReportSections
          sections={[
            {
              label: title,
              value: baseCharacters,
              content: (
                <div
                  className="ae-matrix"
                  style={
                    { "--columns": AEData.elementTags.length } as CSSProperties
                  }
                >
                  <span data-axis="across down" />
                  {AEData.elementTags.map((element) => (
                    <Axis key={element} tag={element} axis="across" />
                  ))}
                  {AEData.weaponTags.map((weapon) => (
                    <React.Fragment key={weapon}>
                      <Axis tag={weapon} axis="down" />
                      {AEData.elementTags.map((element) => (
                        <Portraits
                          key={element}
                          disableGray={false}
                          characters={baseCharacters.filter((c) =>
                            arrAllIncludes(c.personalityIds, [weapon, element]),
                          )}
                        />
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              ),
            },
          ]}
        />
      </Report>
    </>
  );
};

export default LegacyTableAnalysis;
