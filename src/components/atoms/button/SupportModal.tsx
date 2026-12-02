"use client";

import Image from "next/image";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Heart, Mail } from "lucide-react";

function KakaoIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.733 1.617 5.137 4.065 6.563l-.978 3.642a.25.25 0 0 0 .378.277L9.86 19.04A11.34 11.34 0 0 0 12 19.2c5.523 0 10-3.477 10-7.8C22 6.477 17.523 3 12 3z" />
    </svg>
  );
}

interface SupportModalProps {
  children: React.ReactNode;
}

export function SupportModal({ children }: SupportModalProps) {
  const { t } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t("support.title")}</DialogTitle>
        </DialogHeader>

        <ul className="ae-dim grid gap-1">
          <li>{t("support.desc1")}</li>
          <li>{t("support.desc2")}</li>
          <li>{t("support.desc3")}</li>
          <li className="flex items-center gap-1">
            {t("support.desc4")}
            <a
              href="mailto:haulrest@gmail.com"
              className="ae-link inline-flex items-center gap-1"
            >
              <Mail className="w-3 h-3" />
              {t("support.desc4.mail")}
            </a>
            {t("support.desc4.suffix")}
          </li>
        </ul>

        <div className="ae-sites">
          <a
            href="https://buymeacoffee.com/haulrest"
            target="_blank"
            rel="noreferrer"
            className="ae-site overflow-hidden"
            title="Buy me a coffee"
          >
            <Image
              src="/bmc-button.png"
              alt="Buy me a coffee"
              width={48}
              height={48}
              className="w-full h-full object-cover"
            />
          </a>
          <a
            href="https://open.kakao.com/o/s8dGffci"
            target="_blank"
            rel="noreferrer"
            className="ae-site bg-[#FEE500] flex items-center justify-center"
            title="카카오 오픈채팅"
          >
            <KakaoIcon className="w-7 h-7 text-[#391B1B]" />
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SupportButton() {
  const { t } = useTranslation();

  return (
    <SupportModal>
      <button type="button" className="ae-key" data-heart>
        <Heart />
        {t("support.button")}
      </button>
    </SupportModal>
  );
}
