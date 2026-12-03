import React from "react";
import { X } from "lucide-react";
import useCheckStore from "../../../store/useCheckStore";
import { useTranslation } from "react-i18next";
import { getCharacterName, getNumber, getStep } from "../../../util/func";
import { ManifestStatus } from "../../../constants/enum";
import useConfigStore from "../../../store/useConfigStore";
import { CheckEntry, EntryChoice } from "../CheckEntries";

interface CharacterManifestProps {
  info: CharacterSummary;
  status: ManifestStatus;
}

const CharacterManifest: React.FC<CharacterManifestProps> = ({
  info,
  status,
}) => {
  const { manifest, setManifest, weaponTempering, setWeaponTempering } =
    useCheckStore();
  const { showRealName } = useConfigStore();
  const { t } = useTranslation();

  const id = getNumber(info);
  const currentStep = getStep(id, manifest);
  const weaponTemperingStep = getStep(id, weaponTempering);
  const manifestAvailable =
    status === ManifestStatus.incompleted ||
    status === ManifestStatus.completed;

  const changeManifest = (step: number) => {
    const changedManifest = step * 10000 + id;
    const newState = [
      ...manifest.filter((x) => x % 10000 !== id),
      changedManifest,
    ].filter((x) => x >= 10000 && x < 30000);

    setManifest(newState);
  };

  const toggleWeaponTempering = () => {
    const newStep = weaponTemperingStep === 0 ? 1 : 0;
    const encoded = newStep * 10000 + id;
    const newState = [
      ...weaponTempering.filter((x) => x % 10000 !== id),
      encoded,
    ].filter((x) => x >= 10000 && x < 20000);

    setWeaponTempering(newState);
  };

  return (
    <CheckEntry info={info} label={getCharacterName(info, t, showRealName)}>
      {!manifestAvailable ? (
        <span className="ae-dim">{t(`frontend.manifest.alert.${status}`)}</span>
      ) : info.maxManifest > 0 ? (
        <EntryChoice
          name={t("frontend.word.manifest")}
          options={Array.from({ length: info.maxManifest + 1 }, (_, i) => i)}
          value={currentStep}
          onChange={changeManifest}
          getText={(step) => t(`frontend.manifest.step${step}`)}
          getLabel={(step) =>
            step === 0 ? (
              <>
                <X />
                <span className="sr-only">{t("frontend.manifest.step0")}</span>
              </>
            ) : (
              t(`frontend.manifest.step${step}`)
            )
          }
        />
      ) : (
        <span className="ae-dim">{t("frontend.manifest.step0")}</span>
      )}
      {manifestAvailable && info.customManifest && (
        <button
          type="button"
          className="ae-key ae-key-square"
          aria-label={t("frontend.manifest.weaponTempering")}
          title={t("frontend.manifest.weaponTempering")}
          aria-pressed={weaponTemperingStep === 1}
          data-lit={weaponTemperingStep === 1 ? "" : undefined}
          disabled={info.maxManifest > 0 && currentStep < info.maxManifest}
          onClick={toggleWeaponTempering}
        >
          <img
            src={`${process.env.NEXT_PUBLIC_CDN_URL}/icon/weapontempering.png`}
            alt=""
            className="ae-icon"
          />
        </button>
      )}
    </CheckEntry>
  );
};

export default CharacterManifest;
