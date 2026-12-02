"use client";

import { useTranslation } from "react-i18next";
import { usePathname } from "next/navigation";
import useConfigStore from "../../store/useConfigStore";
import { MenuOptions, CheckMenuOptions } from "../../constants/enum";
import SingleToggleButtonGroup from "./SingleToggleButtonGroup";

// The check page lists characters or buddies; the header says which.
function TopNavigateBox() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const { lastCheckMenu, updateLastCheckMenu } = useConfigStore();

  if (pathname.split("/")[1] !== MenuOptions.check) return null;

  return (
    <SingleToggleButtonGroup
      className="ae-kind"
      options={Object.values(CheckMenuOptions)}
      value={lastCheckMenu}
      onChange={updateLastCheckMenu}
      getLabel={(option) => t(`frontend.select.${option}`)}
    />
  );
}

export default TopNavigateBox;
