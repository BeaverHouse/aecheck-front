import React from "react";
import useCheckStore from "../../../store/useCheckStore";
import useConfigStore from "../../../store/useConfigStore";
import { useTranslation } from "react-i18next";
import {
  getNumber,
  getShortCharacterName,
  getStep,
  isUpdatedInWeeks,
} from "../../../util/func";
import { AECharacterStyles } from "../../../constants/enum";
import { cn } from "@/lib/utils";
import { useLongPress } from "../../../hooks/useLongPress";

interface CharacterCheckProps {
  info: CharacterSummary;
  disableShadow: boolean;
  disableGray?: boolean;
  disableTierRing?: boolean;
  onClick?: () => void;
  onLongPress?: () => void;
}

const cdnURL = process.env.NEXT_PUBLIC_CDN_URL;

// Every CDN image here carries crossOrigin="anonymous". The download button copies
// these pictures into canvases so that the capture does not reload them, and a canvas
// holding a plain cross-origin picture cannot be exported afterwards.

function StyleIcon({ style }: { style: string }) {
  if (style === AECharacterStyles.four) return null;
  return (
    <img
      crossOrigin="anonymous"
      src={`${cdnURL}/icon/${style.toLowerCase()}.png`}
      alt={style}
      className="absolute top-[-7px] left-[-7px] z-10 h-[27px] w-[27px]"
    />
  );
}

function GrastaIcon({ step }: { step: number }) {
  if (step === 0) return null;
  return (
    <img
      crossOrigin="anonymous"
      src={`${cdnURL}/icon/grasta${step}.png`}
      alt={`grasta${step}`}
      className="absolute top-[-11px] right-[-11px] z-10 h-[33px] w-[33px]"
    />
  );
}

// The badge at the bottom left: a tempered weapon for a character with a custom manifest, or else a crown
// once the manifest is complete.
function ProgressIcon({
  info,
  manifestStep,
  temperingStep,
}: {
  info: CharacterSummary;
  manifestStep: number;
  temperingStep: number;
}) {
  const tempered = info.customManifest && temperingStep > 0;
  const manifested = info.maxManifest > 0 && manifestStep >= info.maxManifest;
  if (!tempered && !manifested) return null;
  return (
    <div className="absolute bottom-[-8px] left-[-5px] z-10">
      <div className="relative flex h-[23px] w-[23px] items-center justify-center rounded-full bg-black/60">
        <img
          crossOrigin="anonymous"
          src={`${cdnURL}/icon/${tempered ? "weapontempering" : "crown"}.png`}
          alt={tempered ? "weapon tempering" : "complete"}
          className="h-[18px] w-[18px]"
        />
      </div>
    </div>
  );
}

// The portrait, or the larger stellar awakened art once that is complete.
function Portrait({
  id,
  awakened,
  gray,
}: {
  id: string;
  awakened: boolean;
  gray: boolean;
}) {
  const folder = awakened ? "staralign" : "character";
  return (
    <picture className="block h-full w-full rounded-[3px]">
      <source srcSet={`${cdnURL}/${folder}/${id}.webp`} type="image/webp" />
      <img
        crossOrigin="anonymous"
        src={`${cdnURL}/${folder}/${id}.png`}
        alt={id}
        className={cn(
          "pointer-events-none rounded-[3px]",
          awakened
            ? "absolute top-1/2 left-1/2 h-[105px] w-[105px] -translate-x-1/2 -translate-y-1/2 object-cover"
            : "h-full w-full",
          gray && "opacity-50 grayscale",
        )}
      />
    </picture>
  );
}

const rings = {
  op: "ring-2 ring-yellow-500/80",
  super_op: "ring-4 ring-yellow-400",
  recent: "ring-2 ring-[#56b4e9]",
};

// The ring an avatar wears: its tier when tiers show, or else "recent" for a newly updated character.
function highlightOf(
  info: CharacterSummary,
  showTier: boolean,
  showRecent: boolean,
): keyof typeof rings | undefined {
  if (showTier && (info.tier === "op" || info.tier === "super_op")) {
    return info.tier;
  }
  if (showRecent && isUpdatedInWeeks(info.updateDate)) return "recent";
  return undefined;
}

// 캐릭터 체크 UI
const CharacterAvatar: React.FC<CharacterCheckProps> = ({
  info,
  disableShadow,
  disableGray = false,
  disableTierRing = false,
  onClick,
  onLongPress,
}) => {
  const longPress = useLongPress(onLongPress);
  const { inven, grasta, manifest, staralign, weaponTempering } =
    useCheckStore();
  const { showTierBadge, showRealName } = useConfigStore();
  const { t, i18n } = useTranslation();

  const id = getNumber(info);
  const checked = inven.includes(id);
  const highlight = highlightOf(
    info,
    showTierBadge && !disableTierRing,
    !disableShadow,
  );

  return (
    <div
      onClick={onClick}
      {...longPress}
      data-capture-highlight={highlight}
      className={cn(
        "relative h-[75px] w-[75px] cursor-pointer rounded-[3px] select-none [-webkit-touch-callout:none]",
        highlight && rings[highlight],
      )}
    >
      <StyleIcon style={info.style} />
      <GrastaIcon step={getStep(id, grasta)} />
      <ProgressIcon
        info={info}
        manifestStep={getStep(id, manifest)}
        temperingStep={getStep(id, weaponTempering)}
      />
      <Portrait
        id={info.id}
        awakened={checked && getStep(id, staralign) === 3}
        gray={!(checked || disableGray)}
      />
      <div className="absolute right-0 bottom-0 left-0 truncate bg-black/60 px-0.5 py-1 text-center text-xs leading-tight text-white">
        {getShortCharacterName(info, t, i18n.language, showRealName)}
      </div>
    </div>
  );
};

export default CharacterAvatar;
