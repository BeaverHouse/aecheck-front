import { useTranslation } from "react-i18next";
import useFilterStore from "../../../store/useFilterStore";
import useCheckStore from "../../../store/useCheckStore";
import useConfigStore from "../../../store/useConfigStore";
import {
  createCharacterSorter,
  getInvenStatus,
  getNumber,
  getStep,
} from "../../../util/func";
import CharacterStaralign from "../../molecules/character/Staralign";
import { DisplayMode } from "../../../constants/enum";
import { usePagination, getItemsPerPage } from "../../../hooks/usePagination";
import ListPagination from "@/components/molecules/ListPagination";
import { CheckEntries } from "@/components/molecules/CheckEntries";

function StaralignDashboard({
  allCharacters,
  filteredCharacters,
  bar,
}: DashboardProps) {
  const { t, i18n } = useTranslation();
  const { inven, staralign } = useCheckStore();
  const { invenStatusFilter, staralignStatusFilter } = useFilterStore();
  const { displayMode, showRealName } = useConfigStore();

  const targetCharacters = filteredCharacters
    .filter((char) => char.isAwaken)
    .filter(
      (char) =>
        staralignStatusFilter.includes(getStep(getNumber(char), staralign)) &&
        invenStatusFilter.includes(getInvenStatus(allCharacters, char, inven)),
    )
    .sort(createCharacterSorter(t, i18n.language, showRealName));

  const itemsPerPage = getItemsPerPage("card");
  const {
    page,
    setPage,
    totalPages,
    observerTarget,
    getCurrentItems,
    hasMore,
  } = usePagination<CharacterSummary>({
    totalItems: targetCharacters.length,
    displayMode,
    itemsPerPage,
    dependencies: [
      filteredCharacters,
      invenStatusFilter,
      staralignStatusFilter,
    ],
  });

  const currentCharacters = getCurrentItems(targetCharacters);

  return (
    <>
      <div className="ae-bar">{bar}</div>
      <CheckEntries
        characters={currentCharacters}
        entry={(char) => <CharacterStaralign {...char} />}
      />
      {displayMode === DisplayMode.infiniteScroll && hasMore && (
        <div ref={observerTarget} className="ae-dim">
          Loading more characters...
        </div>
      )}
      {displayMode === DisplayMode.pagination && (
        <ListPagination page={page} setPage={setPage} totalPages={totalPages} />
      )}
    </>
  );
}

export default StaralignDashboard;
