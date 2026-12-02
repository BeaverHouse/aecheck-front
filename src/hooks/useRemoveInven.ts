import useCheckStore from "../store/useCheckStore";
import { getNumber } from "../util/func";
import { AECharacterStyles } from "../constants/enum";

/** Unticks a character, with the NS version of a ★4 and the character's buddy. */
export function useRemoveInven(relatedCharacters: CharacterSummary[]) {
  const { inven, buddy, setInven, setBuddy } = useCheckStore();

  return (char: CharacterSummary) => {
    const removeCharIds = [getNumber(char)];

    const isFourStar = char.style === AECharacterStyles.four;
    const NSChar = relatedCharacters.find(
      (c) => c.code === char.code && c.style === AECharacterStyles.normal,
    );

    if (isFourStar && NSChar) {
      removeCharIds.push(getNumber(NSChar));
    }

    setInven(inven.filter((i) => !removeCharIds.includes(i)));

    if (char.buddy) {
      setBuddy(buddy.filter((b) => b !== getNumber(char.buddy!)));
    }
  };
}
