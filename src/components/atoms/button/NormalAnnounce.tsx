"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { useState, useEffect } from "react";

const ANNOUNCE_KEY = "AE_ANNOUNCE_3_2";
const ANNOUNCE_DATE = "20261203"; // a new date shows the banner again to everyone

function NormalAnnounce() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(true);
  const [announceViewed, setAnnounceViewed] = useState(true);

  useEffect(() => {
    const viewed = window.localStorage.getItem(ANNOUNCE_KEY) === ANNOUNCE_DATE;
    setAnnounceViewed(viewed);
  }, []);

  if (announceViewed || !visible) return null;

  const title = "26.12.03 Update";

  const handleDismiss = () => {
    window.localStorage.setItem(ANNOUNCE_KEY, ANNOUNCE_DATE);
    setVisible(false);
  };

  return (
    <div className="ae-notice">
      <b>{title}</b>
      <p>
        {t("announce.desc")}{" "}
        <Link href="/release" prefetch={false} className="ae-link">
          {t("announce.release")}
        </Link>
      </p>
      <button
        type="button"
        className="ae-flat"
        onClick={handleDismiss}
        aria-label="Close announcement"
      >
        <X />
      </button>
    </div>
  );
}

export default NormalAnnounce;
