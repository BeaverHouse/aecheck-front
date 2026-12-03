import React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import { useTranslation } from "react-i18next";
import useConfigStore from "../../store/useConfigStore";
import useCheckStore from "../../store/useCheckStore";
import useModalStore from "../../store/useModalStore";
import {
  DisplayMode,
  PopupOnCheckOptions,
  ThemeOptions,
} from "../../constants/enum";
import Swal from "sweetalert2";
import {
  Sun,
  Moon,
  Scroll,
  Copy,
  ClipboardPaste,
  Upload,
  Eye,
  Info,
  User,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import LanguageButton from "./button/Language";
import TierCriteria from "./TierCriteria";
import SingleToggleButtonGroup from "./SingleToggleButtonGroup";

const SettingsModal: React.FC = () => {
  const {
    displayMode,
    setDisplayMode,
    popupOnCheck,
    setPopupOnCheck,
    theme,
    toggleTheme,
    colorBlindMode,
    setColorBlindMode,
    showTierBadge,
    setShowTierBadge,
    showRealName,
    setShowRealName,
  } = useConfigStore();
  const {
    inven,
    grasta,
    manifest,
    staralign,
    buddy,
    weaponTempering,
    loadSaveData,
  } = useCheckStore();
  const hideModal = useModalStore((state) => state.hideModal);
  const { t } = useTranslation();
  const [showRealNameConfirm, setShowRealNameConfirm] = React.useState(false);
  const [dataOpen, setDataOpen] = React.useState(false);

  const [dataText, setDataText] = React.useState(() =>
    JSON.stringify(
      {
        inven,
        grasta,
        manifest,
        staralign,
        buddy,
        weaponTempering,
      },
      null,
      2,
    ),
  );

  const handleThemeToggle = () => {
    toggleTheme(
      theme === ThemeOptions.dark ? ThemeOptions.light : ThemeOptions.dark,
    );
  };

  const handleRealNameToggle = (enabled: boolean) => {
    if (!enabled) {
      setShowRealName(false);
      return;
    }

    setShowRealNameConfirm(true);
  };

  const confirmRealName = () => {
    setShowRealName(true);
    setShowRealNameConfirm(false);
  };

  const showLoadError = () =>
    Swal.fire({
      text: "Data Load Error",
      width: 280,
      timer: 1000,
      showConfirmButton: false,
      timerProgressBar: true,
    });

  const loadData = (text: string) => {
    try {
      const newData: CheckStateV4 = JSON.parse(text.trim());
      loadSaveData(newData);
      Swal.fire({
        text: "Data Load Success",
        width: 280,
        timer: 2000,
        showConfirmButton: false,
        timerProgressBar: true,
      }).then(() => {
        window.location.reload();
      });
    } catch {
      showLoadError();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(dataText);
    Swal.fire({
      text: "Copied to clipboard!",
      width: 280,
      timer: 1000,
      showConfirmButton: false,
    });
  };

  return (
    <Dialog open={true} onOpenChange={hideModal}>
      <DialogContent data-read>
        <DialogHeader>
          <DialogTitle>{t("settings.title")}</DialogTitle>
          <DialogDescription>{t("settings.description")}</DialogDescription>
        </DialogHeader>

        <div className="ae-setting">
          <h2 className="ae-label">{t("settings.displayMode.title")}</h2>
          {Object.entries(DisplayMode).map(([name, mode]) => (
            <label key={mode} className="ae-option">
              <input
                className="ae-radio"
                type="radio"
                name="displayMode"
                checked={displayMode === mode}
                onChange={() => setDisplayMode(mode)}
              />
              <span>
                <b>{t(`settings.displayMode.${name}`)}</b>
                <small>{t(`settings.displayMode.${name}Desc`)}</small>
              </span>
            </label>
          ))}
        </div>

        <hr className="ae-rule" />

        <div className="ae-setting">
          <h2 className="ae-label">
            <Eye />
            {t("frontend.message.popup-on-check")}
          </h2>
          <SingleToggleButtonGroup
            options={Object.values(PopupOnCheckOptions)}
            value={popupOnCheck}
            onChange={setPopupOnCheck}
            getLabel={(option) => t(`frontend.config.${option}`)}
          />
        </div>

        <hr className="ae-rule" />

        <div className="ae-option">
          <span>
            <b>Language</b>
          </span>
          <LanguageButton />
        </div>
        <label className="ae-option">
          <span>
            <b>
              <Sun />/<Moon />
              Dark Mode
            </b>
          </span>
          <input
            className="ae-switch"
            type="checkbox"
            checked={theme === ThemeOptions.dark}
            onChange={handleThemeToggle}
          />
        </label>
        <label className="ae-option">
          <span>
            <b>{t("settings.colorBlindMode")}</b>
            <small>{t("settings.colorBlindModeDesc")}</small>
          </span>
          <input
            className="ae-switch"
            type="checkbox"
            checked={colorBlindMode}
            onChange={(event) => setColorBlindMode(event.target.checked)}
          />
        </label>
        <label className="ae-option">
          <span>
            <b>
              <User />
              {t("settings.showRealName")}
            </b>
            <small>{t("settings.showRealNameDesc")}</small>
          </span>
          <input
            className="ae-switch"
            type="checkbox"
            checked={showRealName}
            onChange={(event) => handleRealNameToggle(event.target.checked)}
          />
        </label>
        {/* A div, not a label: a label would take the button in it for its control. */}
        <div className="ae-option">
          <span>
            <b>
              {t("settings.showTierBadge")}
              <TierCriteria>
                <button type="button" aria-label="Tier criteria">
                  <Info />
                </button>
              </TierCriteria>
            </b>
            <small>{t("settings.showTierBadgeDesc")}</small>
          </span>
          <input
            className="ae-switch"
            type="checkbox"
            aria-label={t("settings.showTierBadge")}
            checked={showTierBadge}
            onChange={(event) => setShowTierBadge(event.target.checked)}
          />
        </div>

        <hr className="ae-rule" />

        <div className="ae-option">
          <span>
            <b>
              <Scroll />
              {t("frontend.menu.loader")}
            </b>
          </span>
          <button
            type="button"
            className="ae-key ae-key-square"
            aria-label="Copy"
            title="Copy"
            onClick={copyToClipboard}
          >
            <Copy />
          </button>
          <button
            type="button"
            className="ae-key ae-key-square"
            aria-label="Load from clipboard"
            title="Load from clipboard"
            onClick={() =>
              navigator.clipboard.readText().then(loadData, showLoadError)
            }
          >
            <ClipboardPaste />
          </button>
          <button
            type="button"
            className="ae-key ae-key-square"
            aria-label={t("frontend.menu.loader")}
            aria-expanded={dataOpen}
            onClick={() => setDataOpen(!dataOpen)}
          >
            <ChevronDown />
          </button>
        </div>
        {dataOpen && (
          <div className="ae-setting">
            <span className="ae-dim">
              {t("frontend.menu.loader.description")}
            </span>
            <textarea
              className="ae-field"
              rows={8}
              value={dataText}
              onChange={(e) => setDataText(e.target.value)}
            />
            <button
              type="button"
              className="ae-key"
              onClick={() => loadData(dataText)}
            >
              <Upload />
              Load
            </button>
          </div>
        )}
      </DialogContent>
      <AlertDialogPrimitive.Root
        open={showRealNameConfirm}
        onOpenChange={setShowRealNameConfirm}
      >
        <AlertDialogPrimitive.Portal>
          <AlertDialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-[var(--palette-overlay)]" />
          <AlertDialogPrimitive.Content className="ae-dialog fixed left-[50%] top-[50%] z-[70] translate-x-[-50%] translate-y-[-50%] justify-items-center text-center">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <AlertDialogPrimitive.Title className="text-base font-bold">
              {t("settings.showRealNameWarningTitle")}
            </AlertDialogPrimitive.Title>
            <AlertDialogPrimitive.Description className="ae-dim">
              {t("settings.showRealNameWarningDesc")}
            </AlertDialogPrimitive.Description>
            <div className="ae-bar">
              <AlertDialogPrimitive.Action
                className="ae-key"
                data-danger
                onClick={confirmRealName}
              >
                <AlertTriangle />
                {t("settings.showRealNameWarningConfirm")}
              </AlertDialogPrimitive.Action>
              <AlertDialogPrimitive.Cancel className="ae-key">
                {t("frontend.word.cancel")}
              </AlertDialogPrimitive.Cancel>
            </div>
          </AlertDialogPrimitive.Content>
        </AlertDialogPrimitive.Portal>
      </AlertDialogPrimitive.Root>
    </Dialog>
  );
};

export default SettingsModal;
