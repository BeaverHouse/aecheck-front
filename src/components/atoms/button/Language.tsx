import i18n from "../../../i18n";
import { LanguageOptions } from "../../../constants/enum";
import SingleToggleButtonGroup from "../SingleToggleButtonGroup";

function LanguageButton({ className }: { className?: string }) {
  return (
    <SingleToggleButtonGroup
      className={className}
      options={Object.values(LanguageOptions)}
      // The browser reports a region as well, such as ko-KR.
      value={i18n.resolvedLanguage as LanguageOptions}
      onChange={(lang) => i18n.changeLanguage(lang)}
      getLabel={(language) => language.toUpperCase()}
    />
  );
}

export default LanguageButton;
