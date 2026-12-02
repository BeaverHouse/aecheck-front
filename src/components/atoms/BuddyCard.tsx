import React from "react";
import useCheckStore from "../../store/useCheckStore";
import { useTranslation } from "react-i18next";
import useModalStore from "../../store/useModalStore";
import { ModalType } from "../../constants/enum";
import WikiLink from "./WikiLink";
import { getNumber, isUpdatedInWeeks } from "../../util/func";
import { cn } from "@/lib/utils";

interface BuddyCardProps {
  info: BuddyDetail;
  onClick?: () => void;
}

const BuddyCard: React.FC<BuddyCardProps> = ({ info, onClick = () => {} }) => {
  const { buddy, inven } = useCheckStore();
  const { t } = useTranslation();
  const setModal = useModalStore((state) => state.setModal);

  const id = getNumber(info);
  const partnerID = info.characterID
    ? Number(info.characterID.replace("char", ""))
    : -1;
  const isRecent = isUpdatedInWeeks(info.lastUpdated);
  const checked =
    buddy.includes(id) && (partnerID === -1 || inven.includes(partnerID));

  return (
    <div
      className={cn("ae-buddy cursor-pointer", isRecent && "glow-recent")}
      onClick={onClick}
    >
      <div className="relative min-w-[75px] max-w-[75px] h-[75px]">
        <picture>
          <source
            srcSet={`${process.env.NEXT_PUBLIC_CDN_URL}/buddy/${info.id}.webp`}
            type="image/webp"
          />
          <img
            src={`${process.env.NEXT_PUBLIC_CDN_URL}/buddy/${info.id}.png`}
            alt={info.id}
            className={cn(
              "w-[75px] h-[75px] pointer-events-none",
              !checked && "gray",
            )}
          />
        </picture>
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-center text-xs py-1">
          {t(info.id)}
        </div>
      </div>

      {info.characterID ? (
        <picture
          className="ae-face block overflow-hidden"
          onClick={(e) => {
            e.stopPropagation();
            setModal(ModalType.character, info.characterID);
          }}
        >
          <source
            srcSet={`${process.env.NEXT_PUBLIC_CDN_URL}/character/${info.characterID}.webp`}
            type="image/webp"
          />
          <img
            src={`${process.env.NEXT_PUBLIC_CDN_URL}/character/${info.characterID}.png`}
            className={cn("size-full pointer-events-none", !checked && "gray")}
            alt={`link_${id}`}
          />
        </picture>
      ) : (
        <span className="ae-dim">{t(info.path!)}</span>
      )}

      <WikiLink seesaaURL={info.seesaaURL} aewikiURL={info.aewikiURL} />
    </div>
  );
};

export default BuddyCard;
