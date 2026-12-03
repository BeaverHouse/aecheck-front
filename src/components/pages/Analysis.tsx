import useConfigStore from "../../store/useConfigStore";
import { AnalysisMenuOptions } from "../../constants/enum";
import StardreamAnalysis from "../organisms/analysis/StardreamAnalysis";
import { useQuery } from "@tanstack/react-query";
import WhiteKeyAnalysis from "../organisms/analysis/WhiteKeyAnalysis";
import LegacyAnalysis from "../organisms/analysis/LegacyAnalysis";
import LegacyTableAnalysis from "../organisms/analysis/LegacyTableAnalysis";
import Loading from "../atoms/Loading";
import SelectValueStack from "../atoms/SelectValueStack";
import { fetchAPI } from "../../util/api";
import { useTranslation } from "react-i18next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const analyses = {
  [AnalysisMenuOptions.stardream]: StardreamAnalysis,
  [AnalysisMenuOptions.whitekey]: WhiteKeyAnalysis,
  [AnalysisMenuOptions.legacy]: LegacyAnalysis,
  [AnalysisMenuOptions.legacyTable]: LegacyTableAnalysis,
};

function AnalysisPage() {
  const { t } = useTranslation();
  const { lastAnalysisMenu, updateLastAnalysisMenu } = useConfigStore();
  const { isPending, data } = useQuery({
    queryKey: ["getCharacters"],
    queryFn: () => fetchAPI("character"),
    throwOnError: true,
  });

  if (isPending) return <Loading />;

  const allCharacters = (data as APIResponse<CharacterSummary[]>).data;
  const Analysis =
    analyses[lastAnalysisMenu] ?? analyses[AnalysisMenuOptions.stardream];

  return (
    <main className="ae-main">
      <Analysis
        allCharacters={allCharacters}
        title={t(`frontend.select.${lastAnalysisMenu}`)}
        menu={
          <Select
            value={lastAnalysisMenu}
            onValueChange={(menu) =>
              updateLastAnalysisMenu(menu as AnalysisMenuOptions)
            }
          >
            <SelectTrigger>
              <SelectValueStack
                title={t("frontend.menu.analysis")}
                rows={Object.values(AnalysisMenuOptions).map((menu) =>
                  t(`frontend.select.${menu}`),
                )}
              >
                <SelectValue />
              </SelectValueStack>
            </SelectTrigger>
            <SelectContent>
              {Object.values(AnalysisMenuOptions).map((menu) => (
                <SelectItem key={menu} value={menu}>
                  {t(`frontend.select.${menu}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
    </main>
  );
}

export default AnalysisPage;
