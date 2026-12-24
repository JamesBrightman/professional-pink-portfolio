"use client";

import { type MouseEvent, type PointerEvent, useRef, useState } from "react";
import { CvLink } from "@/components/CvLink";
import { socialLinks } from "@/components/gallery/galleryConstants";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { TikTokIcon } from "@/components/icons/TikTokIcon";
import { YouTubeIcon } from "@/components/icons/YouTubeIcon";

const links = [
  { label: "TikTok", href: socialLinks.tikTok, Icon: TikTokIcon },
  { label: "YouTube", href: socialLinks.youTube, Icon: YouTubeIcon },
  { label: "Instagram", href: socialLinks.instagram, Icon: InstagramIcon },
];

export function SocialDock() {
  const [isOpen, setIsOpen] = useState(false);
  const lastPointerType = useRef("");

  const setFromMouse = (event: PointerEvent, open: boolean) => {
    if (event.pointerType === "mouse") {
      setIsOpen(open);
    }
  };
  const handleClick = (event: MouseEvent) => {
    // A mouse has already opened the panel by hovering, so only touch and
    // keyboard (detail 0) presses toggle it.
    const isMouse = event.detail > 0 && lastPointerType.current === "mouse";

    setIsOpen((open) => isMouse || !open);
  };

  return (
    <div
      className="fixed bottom-0 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center"
      onPointerEnter={(event) => setFromMouse(event, true)}
      onPointerLeave={(event) => setFromMouse(event, false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setIsOpen(false);
        }
      }}
    >
      <div
        id="social-panel"
        inert={!isOpen}
        className={`absolute bottom-full pb-2 transition duration-200 ${
          isOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <div className="flex flex-col items-center gap-3 rounded-[18px] border-2 border-brand bg-white px-5 py-4 text-brand shadow-lg">
          <div className="flex gap-3">
            {links.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noreferrer noopener"
                className="flex h-11 w-11 items-center justify-center rounded-full transition hover:-translate-y-1 hover:scale-110 hover:bg-brand hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <Icon />
              </a>
            ))}
          </div>
          <a
            href="mailto:bigpinkenergy@gmail.com"
            className="text-sm font-medium text-foreground hover:underline"
          >
            bigpinkenergy@gmail.com
          </a>
          <CvLink location="social_dock" />
        </div>
      </div>

      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="social-panel"
        onPointerDown={(event) => {
          lastPointerType.current = event.pointerType;
        }}
        onClick={handleClick}
        className="rounded-t-[18px] border-2 border-b-0 border-brand bg-white px-6 py-2 text-sm font-semibold uppercase text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        Say hi
      </button>
    </div>
  );
}
