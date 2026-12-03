import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import CharacterDashboard from "../organisms/check/CharacterDashboard";
import ManifestDashboard from "../organisms/check/ManifestDashboard";
import GrastaDashboard from "../organisms/check/GrastaDashboard";
import StaralignDashboard from "../organisms/check/StaralignDashboard";
import useConfigStore from "../../store/useConfigStore";
import BuddyDashboard from "../organisms/check/BuddyDashboard";
import { CheckMenuOptions, CheckTabOptions } from "../../constants/enum";
import GlobalFilter from "../molecules/GlobalFilter";
import { useTranslation } from "react-i18next";
import Loading from "../atoms/Loading";
import { fetchAPI } from "../../util/api";
import { useCharacterFilter } from "../../hooks/useCharacterFilter";
import FilterRail from "../atoms/FilterRail";
import SingleToggleButtonGroup from "../atoms/SingleToggleButtonGroup";

const dashboards = {
  [CheckTabOptions.inven]: CharacterDashboard,
  [CheckTabOptions.manifest]: ManifestDashboard,
  [CheckTabOptions.grasta]: GrastaDashboard,
  [CheckTabOptions.staralign]: StaralignDashboard,
};

function CheckPage() {
  const { lastCheckMenu, lastCheckTab, updateLastCheckTab } = useConfigStore();
  const { t } = useTranslation();
  const [filterOpen, setFilterOpen] = useState(false);
  const matchesFilter = useCharacterFilter();
  const { isPending, data } = useQuery({
    queryKey: ["getCharacters", "v2"], // 캐시 무효화
    queryFn: () => fetchAPI("character"),
    throwOnError: true,
    staleTime: 0,
    gcTime: 0,
  });

  if (isPending) return <Loading />;

  if (lastCheckMenu === CheckMenuOptions.buddies) {
    return (
      <main className="ae-main">
        <div className="ae-bar">
          <GlobalFilter type={CheckMenuOptions.buddies} />
        </div>
        <BuddyDashboard />
      </main>
    );
  }

  const allCharacters = (data as APIResponse<CharacterSummary[]>).data;
  const filteredCharacters = allCharacters.filter(matchesFilter);
  const Dashboard = dashboards[lastCheckTab];

  return (
    <>
      <FilterRail open={filterOpen} onClose={() => setFilterOpen(false)} />
      <main className="ae-main">
        <Dashboard
          allCharacters={allCharacters}
          filteredCharacters={filteredCharacters}
          bar={
            <>
              <SingleToggleButtonGroup
                className="ae-views"
                options={Object.values(CheckTabOptions)}
                value={lastCheckTab}
                onChange={updateLastCheckTab}
                getLabel={(option) => t(`frontend.word.${option}`)}
              />
              <GlobalFilter
                type={CheckMenuOptions.characters}
                onOpenFilter={() => setFilterOpen(true)}
              />
            </>
          }
        />
      </main>
    </>
  );
}

export default CheckPage;
