import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import useFilterStore from "../../store/useFilterStore";
import PersonalitySelect from "../atoms/PersonalitySelect";
import {
  AEAlterStatus,
  AEAwakenStatus,
  AECategories,
  AECharacterStyles,
  AELightShadow,
  AEManifestLevels,
  CheckTabOptions,
  GrastaWeaponTemperingFilter,
  InvenStatus,
  ManifestStatus,
} from "../../constants/enum";
import useConfigStore from "../../store/useConfigStore";
import { useQuery } from "@tanstack/react-query";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChevronDown, X } from "lucide-react";
import { fetchAPI } from "../../util/api";
import Swal from "sweetalert2";

const cdnURL = process.env.NEXT_PUBLIC_CDN_URL;

function GameIcon({ name }: { name: string }) {
  return <img className="ae-icon" src={`${cdnURL}/icon/${name}.png`} alt="" />;
}

interface KeyGroupProps<T> {
  label: ReactNode;
  options: T[];
  value: T[];
  onChange: (value: T[]) => void;
  getLabel: (option: T) => ReactNode;
}

/** One question of the filter: its name over a row of keys, each lit while the filter keeps it. */
function KeyGroup<T extends string | number | boolean>({
  label,
  options,
  value,
  onChange,
  getLabel,
}: KeyGroupProps<T>) {
  return (
    <div className="ae-group">
      <h2 className="ae-label">{label}</h2>
      <div className="ae-keys">
        {options.map((option) => {
          const isSelected = value.includes(option);
          return (
            <button
              key={String(option)}
              type="button"
              className="ae-key"
              data-lit={isSelected ? "" : undefined}
              aria-pressed={isSelected}
              onClick={() =>
                onChange(
                  isSelected
                    ? value.filter((v) => v !== option)
                    : [...value, option],
                )
              }
            >
              {getLabel(option)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface FilterRailProps {
  open: boolean;
  onClose: () => void;
}

/** The filter of the character list: a panel beside it, or over it where the window is narrow. */
function FilterRail({ open, onClose }: FilterRailProps) {
  const {
    styleFilter,
    manifestFilter,
    categoryFilter,
    alterFilter,
    lightShadowFilter,
    staralignFilter,
    grastaWeaponTemperingFilter,
    dungeon,
    setStyleFilter,
    setManifestFilter,
    setCategoryFilter,
    setAlterFilter,
    setLightShadowFilter,
    setStaralignFilter,
    setGrastaWeaponTemperingFilter,
    setDungeon,
    removeFilter,
    invenStatusFilter,
    setInvenStatusFilter,
    manifestStatusFilter,
    setManifestStatusFilter,
    grastaStatusFilter,
    setGrastaStatusFilter,
    staralignStatusFilter,
    setStaralignStatusFilter,
  } = useFilterStore();
  const lastCheckTab = useConfigStore((state) => state.lastCheckTab);
  const { t } = useTranslation();
  const [dungeonOpen, setDungeonOpen] = useState(false);

  const invenGroup = (
    <KeyGroup
      key="inven"
      label={t("filter.inven")}
      options={Object.values(InvenStatus)}
      value={invenStatusFilter}
      onChange={setInvenStatusFilter}
      getLabel={(opt) => t(`frontend.status.${opt}`)}
    />
  );
  // What only the tab in view filters by, ahead of what every tab does.
  const tabGroups = {
    [CheckTabOptions.inven]: [invenGroup],
    [CheckTabOptions.manifest]: [
      <KeyGroup
        key="manifest"
        label={t("filter.manifest")}
        options={Object.values(ManifestStatus)}
        value={manifestStatusFilter}
        onChange={setManifestStatusFilter}
        getLabel={(opt) => t(`frontend.status.${opt}`)}
      />,
    ],
    [CheckTabOptions.grasta]: [
      <KeyGroup
        key="grasta"
        label={t("filter.grasta")}
        options={[0, 1, 2]}
        value={grastaStatusFilter}
        onChange={setGrastaStatusFilter}
        getLabel={(opt) => (
          <img
            className="size-7"
            src={`${cdnURL}/icon/grasta${opt}.png`}
            alt={t(`grasta.${opt}`)}
            title={t(`grasta.${opt}`)}
          />
        )}
      />,
      invenGroup,
    ],
    [CheckTabOptions.staralign]: [
      <KeyGroup
        key="staralign"
        label={t("filter.staralign")}
        options={[0, 1, 2, 3]}
        value={staralignStatusFilter}
        onChange={setStaralignStatusFilter}
        getLabel={(opt) => (opt === 3 ? t("filter.awakened") : `${opt}/3`)}
      />,
      invenGroup,
    ],
  }[lastCheckTab];

  const { data } = useQuery({
    queryKey: ["getDungeons"],
    queryFn: () => fetchAPI("dungeon"),
    throwOnError: true,
  });
  const dungeons = ((data as APIResponse<DungeonInfo[]>)?.data ?? []).map(
    (info) => info.id,
  );

  return (
    <aside className="ae-rail" data-open={open ? "" : undefined}>
      <header>
        {t("filter.button")}
        <button
          type="button"
          className="ae-flat ae-rail-close"
          aria-label="Close"
          onClick={onClose}
        >
          <X />
        </button>
      </header>
      {tabGroups}
      <hr className="ae-rule" />
      <KeyGroup
        label={t("frontend.filter.style")}
        options={Object.values(AECharacterStyles)}
        value={styleFilter}
        onChange={setStyleFilter}
        getLabel={(opt) => (
          <>
            {opt !== AECharacterStyles.four && (
              <GameIcon name={opt.toLowerCase()} />
            )}
            {opt}
          </>
        )}
      />
      <div className="ae-pair">
        <KeyGroup
          label={t("frontend.word.staralign")}
          options={Object.values(AEAwakenStatus)}
          value={staralignFilter}
          onChange={setStaralignFilter}
          getLabel={(opt) => t(`frontend.staralign.${opt}`)}
        />
        <KeyGroup
          label={t("frontend.filter.light-shadow")}
          options={Object.values(AELightShadow)}
          value={lightShadowFilter}
          onChange={setLightShadowFilter}
          getLabel={(opt) => (
            <>
              <GameIcon name={`type-${opt}`} />
              {t(`frontend.light-shadow.${opt}`)}
            </>
          )}
        />
      </div>
      <KeyGroup
        label={t("frontend.manifest.step1")}
        options={Object.values(AEManifestLevels)}
        value={manifestFilter}
        onChange={setManifestFilter}
        getLabel={(opt) => t(`frontend.manifest.step${opt}`)}
      />
      <KeyGroup
        label={t("frontend.filter.category")}
        options={Object.values(AECategories)}
        value={categoryFilter}
        onChange={setCategoryFilter}
        getLabel={(opt) => t(`frontend.category.${opt.toLowerCase()}`)}
      />
      <div className="ae-pair">
        <KeyGroup
          label={t("frontend.filter.alter")}
          options={Object.values(AEAlterStatus)}
          value={alterFilter}
          onChange={setAlterFilter}
          getLabel={(opt) => t(`alter.${opt}`)}
        />
        <KeyGroup
          label={
            <>
              <GameIcon name="weapontempering" />
              {t("frontend.manifest.weaponTempering")}
            </>
          }
          options={[
            GrastaWeaponTemperingFilter.hasWeaponTempering,
            GrastaWeaponTemperingFilter.noWeaponTempering,
          ]}
          value={grastaWeaponTemperingFilter}
          onChange={setGrastaWeaponTemperingFilter}
          getLabel={(opt) => t(`frontend.filter.weaponTempering.${opt}`)}
        />
      </div>
      <PersonalitySelect />
      <div className="ae-group">
        <h2 className="ae-label">
          <GameIcon name="book" />
          {t("frontend.filter.bookdrop")}
        </h2>
        <Popover open={dungeonOpen} onOpenChange={setDungeonOpen}>
          <PopoverTrigger
            role="combobox"
            aria-expanded={dungeonOpen}
            className="ae-key ae-key-wide"
          >
            {dungeon ? t(dungeon) : t("frontend.word.select", "Select")}
            <ChevronDown />
          </PopoverTrigger>
          <PopoverContent align="start">
            <Command>
              <CommandInput
                placeholder={t("frontend.word.search", "Search...")}
              />
              <CommandList>
                <CommandEmpty>
                  {t("frontend.word.noResults", "No results found.")}
                </CommandEmpty>
                <CommandGroup>
                  {dungeons.map((dungeonId) => (
                    <CommandItem
                      key={dungeonId}
                      value={t(dungeonId)}
                      onSelect={() => {
                        setDungeon(dungeonId === dungeon ? null : dungeonId);
                        setDungeonOpen(false);
                      }}
                      data-state={dungeon === dungeonId ? "checked" : undefined}
                    >
                      {t(dungeonId)}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
      <button
        type="button"
        className="ae-key"
        data-danger
        onClick={() =>
          Swal.fire({
            text: t("frontend.message.clearFilter"),
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes",
            cancelButtonText: t("frontend.word.cancel", "Cancel"),
          }).then((result) => {
            if (result.isConfirmed) removeFilter();
          })
        }
      >
        <X />
        {t("frontend.word.clear", "CLEAR FILTER")}
      </button>
    </aside>
  );
}

export default FilterRail;
