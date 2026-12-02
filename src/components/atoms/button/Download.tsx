import React from "react";
import html2canvas from "html2canvas-pro";
import { Download } from "lucide-react";
import useModalStore from "../../../store/useModalStore";
import { ModalType } from "../../../constants/enum";
import withReactContent from "sweetalert2-react-content";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";
import { saveAs } from "file-saver";
import { isIOS } from "react-device-detect";

const AnnounceSwal = withReactContent(Swal);

const CAPTURE_SCALE = 1.1;

/**
 * Puts the picture each image already shows into the clone as data, so the capture loads
 * nothing.
 *
 * The capture is drawn by the browser from an SVG image of the clone, and an SVG image
 * loads nothing from another address. Reloading by address also lost pictures before: a
 * capture holding 250 images lost about 150 of them. The images carry
 * crossOrigin="anonymous" because a canvas holding a plain cross-origin picture cannot be
 * read back as data.
 */
const inlineImages = (source: HTMLElement, clone: HTMLElement) => {
  const originals = source.querySelectorAll("img");
  clone.querySelectorAll("img").forEach((image, index) => {
    const original = originals[index];
    if (!original?.naturalWidth) return;

    const canvas = document.createElement("canvas");
    canvas.width = original.naturalWidth;
    canvas.height = original.naturalHeight;
    canvas.getContext("2d")?.drawImage(original, 0, 0);
    image.parentElement?.querySelectorAll("source").forEach((s) => s.remove());
    image.removeAttribute("srcset");
    image.src = canvas.toDataURL();
  });
};

/**
 * Moves the element that stands for each ::after to the end of its parent.
 *
 * The clone turns ::before and ::after into elements but adds the ::after one ahead of the
 * children it then copies, so a rule after a title stood before the title.
 */
const moveAfterToEnd = (clone: HTMLElement) => {
  clone
    .querySelectorAll(
      ":not(html2canvaspseudoelement)[class~='___html2canvas___pseudoelement_after']",
    )
    .forEach((parent) => {
      const pseudos = parent.querySelectorAll(
        ":scope > html2canvaspseudoelement",
      );
      const hasBefore = parent.classList.contains(
        "___html2canvas___pseudoelement_before",
      );
      parent.append(pseudos[hasBefore ? 1 : 0]);
    });
};

interface DownloadProps {
  tag: string;
}

/**
 * Downloader
 *
 * 특정 태그가 달린 div 영역을 이미지로 다운로드할 수 있게 합니다.
 * 일부 기기에서 동작하지 않을 수도 있습니다.
 *
 * @param tag
 */
const DownloadButton: React.FC<DownloadProps> = ({ tag }) => {
  const { t, i18n } = useTranslation();
  const setModal = useModalStore((state) => state.setModal);
  const hideModal = useModalStore((state) => state.hideModal);

  const handleSaveClick = async () => {
    const element = document.getElementById(tag);
    if (!element) return;

    // GA4 다운로드 이벤트 추적
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("event", "download_image", {
        event_category: "engagement",
        event_label: tag,
      });
    }

    setModal(ModalType.loading);
    try {
      // Detect dark mode and set appropriate background color
      const isDark = document.documentElement.classList.contains("dark");

      // A report saved as an image keeps its own width, so it is the same from any window.
      element.toggleAttribute("data-export", true);

      const captureWidth = element.scrollWidth;
      const captureHeight = element.scrollHeight;

      const canvas = await html2canvas(element, {
        scale: CAPTURE_SCALE,
        // The browser draws the report itself: html2canvas's own drawing has no mask,
        // clip-path or scale, which the report's cat, title tab and rules use.
        foreignObjectRendering: true,
        allowTaint: true,
        useCORS: true,
        width: captureWidth,
        height: captureHeight,
        backgroundColor: isDark ? "#171717" : "#ffffff",
        onclone: (_: Document, clonedElement: HTMLElement) => {
          inlineImages(element, clonedElement);
          moveAfterToEnd(clonedElement);

          // The browser's drawing moves the image by the element's place on the page, though
          // the element it draws already stands at the image's corner; at the page's corner
          // there is nothing to move.
          Object.assign(clonedElement.style, {
            position: "absolute",
            left: "0",
            top: "0",
            margin: "0",
          });

          clonedElement.style.width = `${captureWidth}px`;
          clonedElement.style.height = `${captureHeight}px`;
          clonedElement.style.maxHeight = "none";
          clonedElement.style.overflow = "visible";
          clonedElement.scrollLeft = 0;
          clonedElement.scrollTop = 0;

          const highlights = [
            {
              selector: '[data-capture-highlight="recent"], .glow-recent',
              border: "2px solid #56b4e9",
            },
            {
              selector: '[data-capture-highlight="op"], .glow-op',
              border: "2px solid rgba(250, 204, 21, 0.8)",
            },
            {
              selector: '[data-capture-highlight="super_op"], .glow-super-op',
              border: "4px solid #fde047",
            },
          ];

          highlights.forEach(({ selector, border }) => {
            clonedElement
              .querySelectorAll<HTMLElement>(selector)
              .forEach((highlighted) => {
                highlighted.style.setProperty(
                  "box-shadow",
                  "none",
                  "important",
                );
                const position =
                  highlighted.ownerDocument.defaultView?.getComputedStyle(
                    highlighted,
                  ).position;
                if (!position || position === "static") {
                  highlighted.style.position = "relative";
                }

                const overlay = highlighted.ownerDocument.createElement("div");
                Object.assign(overlay.style, {
                  position: "absolute",
                  inset: "0",
                  border,
                  borderRadius: "inherit",
                  boxSizing: "border-box",
                  pointerEvents: "none",
                  zIndex: "5",
                });
                highlighted.appendChild(overlay);
              });
          });
        },
      });

      if (navigator.userAgent.match(/NAVER|KAKAOTALK/i)) {
        Swal.fire({
          title: "File Upload",
          html: `<p style="font-size: 14px;">${
            i18n.language === "ko"
              ? "인앱 브라우저는 서버에 파일을 업로드합니다."
              : "Image will be downloaded after uploading to the server."
          }</p>`,
          width: 300,
          showCancelButton: true,
        }).then(async (result) => {
          if (result.isConfirmed) {
            canvas.toBlob(
              async (blob) => {
                try {
                  if (!blob) {
                    hideModal();
                    return Swal.fire({
                      icon: "error",
                      text: "Image error",
                      width: 280,
                      timer: 1500,
                      showConfirmButton: false,
                    });
                  }

                  const formData = new FormData();
                  const fileName = `${Date.now().toString()}.jpg`;
                  formData.append("file", blob, fileName);
                  formData.append("upload_path", "user-image");

                  const uploadURL = `https://api.tinyclover.com/file-manager/v1/files/upload`;
                  const res = await fetch(uploadURL, {
                    method: "POST",
                    headers: {
                      "X-Access-Token": process.env.NEXT_PUBLIC_API_KEY!,
                    },
                    body: formData,
                    signal: AbortSignal.timeout(15000),
                  });
                  const response = (await res.json()) as APIResponse<{
                    file_name: string;
                    file_size: number;
                    file_url: string;
                    s3_path: string;
                  }>;
                  const link = document.createElement("a");

                  document.body.appendChild(link);

                  link.href = response.data.file_url;
                  link.target = "_blank";
                  link.rel = "noopener noreferrer";
                  link.click();
                  hideModal();
                } catch {
                  hideModal();
                  AnnounceSwal.fire({
                    icon: "error",
                    title: "Image Upload Error",
                    text: "Please try again later.",
                    confirmButtonText: "Ok",
                  });
                }
              },
              "image/jpeg",
              0.95,
            );
          } else {
            hideModal();
          }
        });
      } else {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              hideModal();
              return Swal.fire({
                icon: "error",
                text: "Image error",
                width: 280,
                timer: 1500,
                showConfirmButton: false,
              });
            }
            saveAs(blob, `${Date.now().toString()}${isIOS ? "" : ".jpg"}`);
            hideModal();
          },
          "image/jpeg",
          0.95,
        );
      }
    } catch {
      hideModal();
      AnnounceSwal.fire({
        icon: "error",
        title: "Image Download Error",
        text: "Please try again later.",
        confirmButtonText: "Ok",
      });
    } finally {
      element.toggleAttribute("data-export", false);
    }
  };

  return (
    <button type="button" className="ae-key" onClick={handleSaveClick}>
      <Download />
      {t("frontend.download.save")}
    </button>
  );
};

export default DownloadButton;
