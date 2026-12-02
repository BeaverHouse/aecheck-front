import React from "react";
import { Funnel } from "lucide-react";
import { CheckMenuOptions } from "../../constants/enum";
import SearchField from "../atoms/SearchField";
import { useTranslation } from "react-i18next";

interface GlobalFilterProps {
  type: CheckMenuOptions;
  /** Opens the filter where the window is too narrow to keep it beside the list. */
  onOpenFilter?: () => void;
}

const GlobalFilter: React.FC<GlobalFilterProps> = ({ type, onOpenFilter }) => {
  const { t } = useTranslation();
  return (
    <div className="ae-find">
      {onOpenFilter && (
        <button
          type="button"
          className="ae-key ae-key-square ae-rail-open"
          aria-label={t("filter.button")}
          title={t("filter.button")}
          onClick={onOpenFilter}
        >
          <Funnel />
        </button>
      )}
      <SearchField label={t(`frontend.search.label.${type}`)} />
    </div>
  );
};

export default GlobalFilter;
