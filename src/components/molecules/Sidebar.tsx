"use client";

import { useRef } from "react";
import { Menu, X } from "lucide-react";
import LanguageButton from "../atoms/button/Language";
import { AppInfo } from "../../constants";
import SiteNav from "./SiteNav";

function AECheckSidebar() {
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();

  return (
    <>
      <button
        type="button"
        className="ae-key ae-key-square ae-menu"
        aria-label="Menu"
        onClick={() => drawer.current?.showModal()}
      >
        <Menu />
      </button>
      <dialog
        ref={drawer}
        className="ae-dialog"
        data-side
        aria-label="Menu"
        // A press on the backdrop reaches the dialog itself, past its right edge.
        onClick={(event) => {
          if (event.clientX > event.currentTarget.getBoundingClientRect().right)
            close();
        }}
      >
        <header>
          {AppInfo.name}
          <button
            type="button"
            className="ae-flat"
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </header>
        <SiteNav onNavigate={close} />
        <LanguageButton />
      </dialog>
    </>
  );
}

export default AECheckSidebar;
