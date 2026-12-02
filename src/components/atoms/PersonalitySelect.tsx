"use client";

import React, { useState } from "react";
import useFilterStore from "../../store/useFilterStore";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, X } from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAPI } from "../../util/api";

interface MultiSelectProps {
  label: string;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  getOptionLabel: (opt: string) => string;
}

const MultiSelect: React.FC<MultiSelectProps> = ({
  label,
  options,
  value,
  onChange,
  getOptionLabel,
}) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (option: string) => {
    const newValue = value.includes(option)
      ? value.filter((v) => v !== option)
      : [...value, option];
    onChange(newValue);
  };

  const handleRemove = (option: string) => {
    onChange(value.filter((v) => v !== option));
  };

  return (
    <div className="ae-group">
      <h2 className="ae-label">{label}</h2>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          role="combobox"
          aria-expanded={open}
          className="ae-key ae-key-wide"
        >
          Select
          <ChevronDown />
        </PopoverTrigger>
        {value.length > 0 && (
          <div className="ae-bar">
            {value.map((item) => (
              <span
                key={item}
                className="ae-tag inline-flex items-center gap-1"
              >
                {getOptionLabel(item)}
                <button
                  type="button"
                  aria-label={`Remove ${getOptionLabel(item)}`}
                  onClick={() => handleRemove(item)}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
        <PopoverContent align="start">
          <Command>
            <CommandInput placeholder="Search..." />
            <CommandList onWheel={(e) => e.stopPropagation()}>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option}
                    value={getOptionLabel(option)}
                    onSelect={() => handleSelect(option)}
                    data-state={value.includes(option) ? "checked" : undefined}
                  >
                    {getOptionLabel(option)}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

const PersonalitySelect: React.FC = () => {
  const { essenTialPersonalityTags, choosePersonalityTags, setPersonalities } =
    useFilterStore();
  const { t } = useTranslation();

  const { isPending, error, data } = useQuery({
    queryKey: ["getPersonalities"],
    queryFn: () => fetchAPI("personality"),
    throwOnError: true,
  });

  if (isPending)
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-[200px]" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-4 w-[200px]" />
        <Skeleton className="h-9 w-full" />
      </div>
    );

  if (error)
    return (
      <div className="text-destructive text-xs">
        An error has occurred: {error.message}
      </div>
    );

  const personalities = (data as APIResponse<IDInfo[]>).data.map(
    (info) => info.id,
  );

  return (
    <>
      <MultiSelect
        label={t("frontend.filter.essentialpersonality")}
        options={personalities}
        value={essenTialPersonalityTags}
        onChange={(value) => setPersonalities(value, true)}
        getOptionLabel={(opt) => t(opt)}
      />
      <MultiSelect
        label={t("frontend.filter.choosepersonality")}
        options={personalities}
        value={choosePersonalityTags}
        onChange={(value) => setPersonalities(value, false)}
        getOptionLabel={(opt) => t(opt)}
      />
    </>
  );
};

export default PersonalitySelect;
