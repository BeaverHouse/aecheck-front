import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import useFilterStore from "../../../store/useFilterStore";
import useCheckStore from "../../../store/useCheckStore";
import {
  createCharacterSorter,
  getNumber,
  getInvenStatus,
  isUpdatedInWeeks,
} from "../../../util/func";
import {
  AECharacterStyles,
  DisplayMode,
  ModalType,
  PopupOnCheckOptions,
} from "../../../constants/enum";
import CharacterAvatar from "../../atoms/character/Avatar";
import useModalStore from "../../../store/useModalStore";
import useConfigStore from "../../../store/useConfigStore";
import Swal from "sweetalert2";
import { usePagination, getItemsPerPage } from "../../../hooks/usePagination";
import ListPagination from "@/components/molecules/ListPagination";
import { useAddInven } from "../../../hooks/useAddInven";
import { useRemoveInven } from "../../../hooks/useRemoveInven";
import ScreenshotImport from "./ScreenshotImport";
import { CheckCheck, Eraser } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import BulkActionsMenu from "@/components/molecules/BulkActionsMenu";

// A ☆4 with no ☆5 version: it is listed and opens its details, and has no ownership.
const isViewOnly = (char: CharacterSummary) => getNumber(char) >= 1000;

function CharacterDashboard({
  allCharacters,
  filteredCharacters,
  bar,
}: DashboardProps) {
  const { t, i18n } = useTranslation();
  const { invenStatusFilter } = useFilterStore();
  const { inven, buddy, setInven, setBuddy } = useCheckStore();
  const { popupOnCheck, displayMode, showRealName } = useConfigStore();
  const setModal = useModalStore((state) => state.setModal);

  const sorter = createCharacterSorter(t, i18n.language, showRealName);
  const targetCharacters = filteredCharacters
    .filter(
      (char) =>
        !isViewOnly(char) &&
        invenStatusFilter.includes(getInvenStatus(allCharacters, char, inven)),
    )
    .sort(sorter);
  const listedCharacters = [
    ...targetCharacters,
    ...filteredCharacters.filter(isViewOnly).sort(sorter),
  ];

  const addInven = useAddInven(allCharacters);
  const removeSingleInven = useRemoveInven(allCharacters);
  const showDetail = (char: CharacterSummary) =>
    setModal(ModalType.character, char.id);

  const addSingleInven = (char: CharacterSummary) => {
    addInven([char]);

    if (
      popupOnCheck === PopupOnCheckOptions.all ||
      (popupOnCheck === PopupOnCheckOptions.fourOnly &&
        char.style === AECharacterStyles.four)
    ) {
      showDetail(char);
    }
  };

  const checkAll = () => {
    Swal.fire({
      text: t("frontend.message.character.checkall"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    }).then((result) => {
      if (result.isConfirmed) {
        const newInven = [
          ...inven,
          ...targetCharacters.map((char) => getNumber(char)),
        ];

        const newCodes = targetCharacters.map((char) => char.code);

        const fourStars = allCharacters.filter(
          (char) =>
            char.style === AECharacterStyles.four &&
            newCodes.includes(char.code),
        );
        for (const char of fourStars) {
          newInven.push(getNumber(char));
        }
        setInven(newInven);

        const newBuddy = [
          ...buddy,
          ...targetCharacters
            .filter((char) => char.buddy)
            .map((char) => getNumber(char.buddy!)),
        ];
        setBuddy(newBuddy);
      }
    });
  };

  const uncheckAll = () => {
    Swal.fire({
      text: t("frontend.message.character.uncheckall"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    }).then((result) => {
      if (result.isConfirmed) {
        const removeInven = [
          ...targetCharacters.map((char) => getNumber(char)),
        ];

        const newCodes = targetCharacters.map((char) => char.code);

        const normalStyles = allCharacters.filter(
          (char) =>
            char.style === AECharacterStyles.normal &&
            newCodes.includes(char.code),
        );
        for (const char of normalStyles) {
          removeInven.push(getNumber(char));
        }
        setInven(inven.filter((i) => !removeInven.includes(i)));

        const removeBuddy = [
          ...targetCharacters
            .filter((char) => char.buddy)
            .map((char) => getNumber(char.buddy!)),
        ];
        setBuddy(buddy.filter((b) => !removeBuddy.includes(b)));
      }
    });
  };

  const toggleSingleInven = (char: CharacterSummary) => {
    const id = getNumber(char);
    if (inven.includes(id)) {
      removeSingleInven(char);
    } else {
      addSingleInven(char);
    }
  };

  const itemsPerPage = getItemsPerPage("avatar");
  const {
    page,
    setPage,
    totalPages,
    observerTarget,
    getCurrentItems,
    hasMore,
  } = usePagination<CharacterSummary>({
    totalItems: listedCharacters.length,
    displayMode,
    itemsPerPage,
    dependencies: [filteredCharacters, invenStatusFilter],
  });

  // What is in view, in the list's own order: the recent, the rest, then
  // the ☆4 with no ☆5, which have no ownership to check.
  const currentCharacters = getCurrentItems(listedCharacters);
  const isRecent = (char: CharacterSummary) =>
    isUpdatedInWeeks(char.updateDate || char.lastUpdated);
  const parts = [
    {
      title: t("check.recent"),
      note: t("check.pressNote"),
      members: currentCharacters.filter(
        (char) => !isViewOnly(char) && isRecent(char),
      ),
    },
    {
      title: t("filter.all"),
      note: t("check.pressNote"),
      members: currentCharacters.filter(
        (char) => !isViewOnly(char) && !isRecent(char),
      ),
    },
    {
      title: t("check.fourOnly"),
      note: t("check.viewOnlyNote"),
      members: currentCharacters.filter(isViewOnly),
    },
  ].filter((part) => part.members.length > 0);

  return (
    <>
      <div className="ae-bar">
        {bar}
        <div className="ae-actions">
          <ScreenshotImport allCharacters={allCharacters} />
          <BulkActionsMenu>
            <DropdownMenuItem onSelect={checkAll}>
              <CheckCheck />
              CHECK ALL
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={uncheckAll}>
              <Eraser />
              CLEAR ALL
            </DropdownMenuItem>
          </BulkActionsMenu>
        </div>
      </div>
      {parts.map((part, index) => (
        <Fragment key={part.title}>
          <h2 className="ae-label ae-part">
            {part.title}
            {/* What pressing does is said once, and again where it differs. */}
            {(index === 0 || part.note !== parts[0].note) && (
              <span className="ae-dim">{part.note}</span>
            )}
          </h2>
          <div className="ae-tiles">
            {part.members.map((char) => (
              <CharacterAvatar
                key={`char-${char.id}`}
                info={char}
                disableShadow={false}
                disableGray={isViewOnly(char)}
                onClick={() =>
                  isViewOnly(char) ? showDetail(char) : toggleSingleInven(char)
                }
                onLongPress={() => showDetail(char)}
              />
            ))}
          </div>
        </Fragment>
      ))}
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

export default CharacterDashboard;
