"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- the /jp/ recruiting site is a static mirror served
   outside the Next.js router (public/jp, see src/middleware.ts), so next/link would 404; a real page load
   is exactly what these links need. */

import Image from "next/image";
import { useState } from "react";

// Header of the Japanese recruiting site (public/jp/index.html), reproduced for the "S.E.A.T.S Inc. IN
// NUMBERS" page: a visitor arriving from the recruiting LP must not land on the corporate site's menu.
const NAV = [
  { href: "/jp/#ceo-message", label: "代表メッセージ" },
  { href: "/jp/#candidates", label: "求める人物像" },
  { href: "/jp/#positions", label: "募集ポジション" },
  { href: "/jp/#whoweare", label: "会社紹介" },
] as const;

export default function JpLpHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_rgba(34,56,75,0.06)]">
      <div className="relative mx-auto flex w-full max-w-[1320px] items-center justify-between gap-6 px-6 py-[18px] max-tablet:px-5 max-tablet:py-3.5">
        <a href="https://seats-inc.com/" className="shrink-0">
          <Image
            src="/jp/image/logo.png"
            alt="S.E.A.T.S Inc. - South East Asia Trading and Service"
            width={230}
            height={46}
            priority
            className="h-[42px] w-auto max-tablet:h-9"
          />
        </a>

        <button
          type="button"
          aria-label={open ? "メニューを閉じる" : "メニューを開く"}
          aria-expanded={open}
          aria-controls="jp-header-nav"
          onClick={() => setOpen((v) => !v)}
          className="flex h-11 w-11 flex-col justify-center gap-[5px] p-2.5 tablet:hidden"
        >
          <span className={`block h-0.5 w-full bg-[#22384b] transition-transform ${open ? "translate-y-[7px] rotate-45" : ""}`} />
          <span className={`block h-0.5 w-full bg-[#22384b] transition-opacity ${open ? "opacity-0" : ""}`} />
          <span className={`block h-0.5 w-full bg-[#22384b] transition-transform ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>

        <nav
          id="jp-header-nav"
          aria-label="メインナビゲーション"
          className={`${
            open ? "block" : "hidden"
          } absolute inset-x-0 top-full bg-white px-5 pb-7 pt-5 shadow-[0_6px_24px_rgba(34,56,75,0.08)] tablet:static tablet:block tablet:bg-transparent tablet:p-0 tablet:shadow-none`}
        >
          <ul className="flex flex-col tablet:flex-row tablet:items-center tablet:gap-[34px]">
            {NAV.map((item) => (
              <li key={item.href} className="border-b border-[#e3e8ec] tablet:border-0">
                <a
                  href={item.href}
                  className="block py-3.5 text-[15px] font-medium text-[#22384b] hover:text-[#0b83c7] tablet:py-0"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="mt-[18px] border-0 tablet:mt-0">
              <a
                href="/jp/#contact"
                className="block rounded-full bg-[#14212d] px-[26px] py-3 text-center text-[14px] font-bold text-white transition-opacity hover:text-white hover:opacity-85 tablet:inline-block"
              >
                カジュアル面談を予約
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
