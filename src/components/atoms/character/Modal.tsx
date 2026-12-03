import React, { type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import useModalStore from "../../../store/useModalStore";
import { AlertCircle, Crown } from "lucide-react";
import SingleToggleButtonGroup from "../SingleToggleButtonGroup";
import { useAddInven } from "../../../hooks/useAddInven";
import { useRemoveInven } from "../../../hooks/useRemoveInven";
import {
  getCharacterName,
  getInvenStatus,
  getNumber,
  getStep,
} from "../../../util/func";
import useCheckStore from "../../../store/useCheckStore";
import useConfigStore from "../../../store/useConfigStore";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { InvenStatus } from "../../../constants/enum";
import WikiLink from "../WikiLink";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import TierCriteria from "../TierCriteria";
import { fetchAPI } from "../../../util/api";
import Loading from "../Loading";
import MemoirInfo from "./MemoirInfo";

const cdnURL = process.env.NEXT_PUBLIC_CDN_URL;

function ModalFrame({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  const hideModal = useModalStore((state) => state.hideModal);
  return (
    <Dialog open={true} onOpenChange={hideModal}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

function StatusLine({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full items-center">
      {icon}
      <p className="text-sm font-medium text-foreground">{children}</p>
    </div>
  );
}

function TierBadge({ tier }: { tier: string }) {
  const color = tier === "super_op" ? "text-yellow-400" : "text-yellow-600";
  return (
    <TierCriteria>
      <button className="flex items-center gap-1 mt-1 w-fit cursor-pointer">
        <Crown className={`w-4 h-4 ${color}`} />
        <span className={`text-xs font-bold ${color}`}>
          {tier === "super_op" ? "Super OP" : "OP"}
        </span>
      </button>
    </TierCriteria>
  );
}

function Portrayal({ character }: { character: CharacterDetail }) {
  const showTierBadge = useConfigStore((state) => state.showTierBadge);
  return (
    <div className="ae-bar">
      <picture>
        <source
          srcSet={`${cdnURL}/character/${character.id}.webp`}
          type="image/webp"
        />
        <img
          src={`${cdnURL}/character/${character.id}.png`}
          alt={character.id}
          className="w-[75px] h-[75px] pointer-events-none"
        />
      </picture>
      <div className="flex-grow">
        <p>Release: {dayjs(character.updateDate).format("YYYY-MM-DD")}</p>
        {showTierBadge && character.tier && <TierBadge tier={character.tier} />}
      </div>
      <WikiLink
        seesaaURL={character.seesaaURL}
        aewikiURL={character.aewikiURL}
      />
    </div>
  );
}

/** Whether the character is owned, set here as pressing its portrait sets it. */
function Ownership({
  character,
  relatedCharacters,
}: {
  character: CharacterDetail;
  relatedCharacters: CharacterSummary[];
}) {
  const { t } = useTranslation();
  const inven = useCheckStore((state) => state.inven);
  const addInven = useAddInven(relatedCharacters);
  const removeInven = useRemoveInven(relatedCharacters);
  const id = getNumber(character);

  return (
    <div className="ae-group">
      <h2 className="ae-label">{t("frontend.word.inven")}</h2>
      {id < 1000 ? (
        <SingleToggleButtonGroup
          options={[InvenStatus.notOwned, InvenStatus.owned]}
          value={inven.includes(id) ? InvenStatus.owned : InvenStatus.notOwned}
          onChange={(status) =>
            status === InvenStatus.owned
              ? addInven([character])
              : removeInven(character)
          }
          getLabel={(status) => t(`frontend.status.${status}`)}
        />
      ) : (
        <span className="ae-dim">{t("check.viewOnlyDetail")}</span>
      )}
      {getInvenStatus(relatedCharacters, character, inven) ===
        InvenStatus.ccRequired && (
        <StatusLine
          icon={<AlertCircle className="w-7 h-7 text-yellow-500 mr-2" />}
        >
          {t(`frontend.status.${InvenStatus.ccRequired}`)}
        </StatusLine>
      )}
    </div>
  );
}

/** What the character has finished: its manifest, its weapon tempering, its awakening. */
function Completions({ character }: { character: CharacterDetail }) {
  const { t } = useTranslation();
  const { inven, manifest, staralign, weaponTempering } = useCheckStore();
  const id = getNumber(character);
  const tempered =
    character.customManifest && getStep(id, weaponTempering) === 1;
  const manifested =
    character.maxManifest > 0 &&
    getStep(id, manifest) === character.maxManifest;
  const awakened = getStep(id, staralign) === 3 && inven.includes(id);
  const iconClass = "w-7 h-7 mr-2";

  return (
    <>
      {!tempered && manifested && (
        <StatusLine
          icon={
            <img
              src={`${cdnURL}/icon/crown.png`}
              alt="complete"
              className={iconClass}
            />
          }
        >
          {t(`frontend.manifest.step${character.maxManifest}`)} Complete
        </StatusLine>
      )}
      {tempered && (
        <StatusLine
          icon={
            <img
              src={`${cdnURL}/icon/weapontempering.png`}
              alt="weapon tempering complete"
              className={iconClass}
            />
          }
        >
          {t("frontend.manifest.weaponTempering")} Complete
        </StatusLine>
      )}
      {awakened && (
        <StatusLine
          icon={
            <img
              src={`${cdnURL}/staralign/${character.id}.png`}
              alt="complete"
              className={iconClass}
            />
          }
        >
          {t("frontend.word.staralign")} Complete
        </StatusLine>
      )}
    </>
  );
}

function Traits({ character }: { character: CharacterDetail }) {
  const { t } = useTranslation();
  const personalityIds = Array.isArray(character.personalityIds)
    ? character.personalityIds
    : [];

  return (
    <>
      <div className="ae-pair">
        {(["element", "weapon"] as const).map((kind, index) => (
          <div key={kind} className="ae-group">
            <h2 className="ae-label">{t(`frontend.word.${kind}`)}</h2>
            <div className="ae-bar">
              {personalityIds
                .filter((id) => id.startsWith(`personality0${index}`))
                .map((id) => (
                  <img
                    key={id}
                    src={`${cdnURL}/icon/${id}.png`}
                    alt={id}
                    className="w-[30px] h-[30px] pointer-events-none"
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className="ae-group">
        <h2 className="ae-label">{t(`frontend.word.personality`)}</h2>
        <div className="ae-bar">
          {personalityIds
            .filter((id) => !id.endsWith("000"))
            .map((id) => (
              <span key={id} className="ae-tag">
                {t(id)}
              </span>
            ))}
        </div>
      </div>
    </>
  );
}

function BuddyOf({ buddy }: { buddy: NonNullable<CharacterDetail["buddy"]> }) {
  const { t } = useTranslation();
  return (
    <div className="ae-group">
      <h2 className="ae-label">{t(`frontend.word.buddy`)}</h2>
      <div className="ae-bar">
        <picture>
          <source
            srcSet={`${cdnURL}/buddy/${buddy.id}.webp`}
            type="image/webp"
          />
          <img
            src={`${cdnURL}/buddy/${buddy.id}.png`}
            alt={buddy.id}
            className="w-[50px] h-[50px] border border-border rounded-[5px] pointer-events-none inline-block"
          />
        </picture>
        {t(buddy.id)}
      </div>
    </div>
  );
}

const CharacterModal: React.FC = () => {
  const grasta = useCheckStore((state) => state.grasta);
  const showRealName = useConfigStore((state) => state.showRealName);
  const characterID = useModalStore((state) => state.characterID);
  const { t } = useTranslation();

  const characterDetailQuery = useQuery({
    queryKey: ["getCharacterDetail", characterID],
    queryFn: () => fetchAPI(`character/${characterID}`),
    throwOnError: true,
  });

  const relatedCharacterQuery = useQuery({
    queryKey: ["getRelatedCharacter", characterID],
    queryFn: () => fetchAPI(`character/related/${characterID}`),
    throwOnError: true,
  });

  const error = characterDetailQuery.error ?? relatedCharacterQuery.error;
  if (error) {
    return (
      <ModalFrame title="Error">
        <div className="text-destructive">
          An error has occurred: {error.message}
        </div>
      </ModalFrame>
    );
  }

  if (characterDetailQuery.isPending || relatedCharacterQuery.isPending) {
    return (
      <ModalFrame title="Loading...">
        <Loading />
      </ModalFrame>
    );
  }

  const character = (characterDetailQuery.data as APIResponse<CharacterDetail>)
    .data;
  const relatedCharacters = (
    relatedCharacterQuery.data as APIResponse<CharacterSummary[]>
  ).data;

  return (
    <ModalFrame
      title={
        <>
          {getCharacterName(character, t, showRealName)} ({character.style})
          <img
            src={`${cdnURL}/icon/type-${character.lightShadow}.png`}
            alt={character.lightShadow}
            className="ae-icon"
          />
        </>
      }
    >
      <Portrayal character={character} />
      <Ownership character={character} relatedCharacters={relatedCharacters} />
      <Completions character={character} />
      <Traits character={character} />
      {character.buddy && <BuddyOf buddy={character.buddy} />}
      <MemoirInfo
        characterData={character}
        currentGrastaStep={getStep(getNumber(character), grasta)}
      />
    </ModalFrame>
  );
};

export default CharacterModal;
