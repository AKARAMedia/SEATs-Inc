import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Montserrat } from "next/font/google";
import CompanyTitle from "@/components/sections/CompanyTitle";
import StatIcon from "@/components/sections/StatIcon";
import { getPage } from "@/lib/pages/store";
import { isLang, LANG_COOKIE, type Lang } from "@/lib/i18n";
import { pick } from "@/content/site";
import type { Stat } from "@/content/pages/in-numbers";

// Big figures use Montserrat, as in the mockup (and like the Recruit page's heading).
const montserrat = Montserrat({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "S.E.A.T.S Inc. in numbers",
  description:
    "S.E.A.T.S Inc. in figures: history, members, business, global trade, products, logistics, our farm and experience.",
};

/** Pills under a section's cards (brand names, business areas, countries, transport modes). */
const PILL = {
  brand: "flex items-center justify-center rounded-full bg-secondary px-4 py-2.5 text-center text-[13px] font-extrabold leading-[1.35] text-white",
  chip: "rounded-full bg-primary px-3.5 py-1.5 text-[14px] font-bold text-white",
  outline: "rounded-full border border-[#d6e4ef] bg-[#f1f7fb] px-3.5 py-1.5 text-[14px] font-bold text-heading",
} as const;

function StatCard({ stat, lang }: { stat: Stat; lang: Lang }) {
  const plus = stat.value.endsWith("+");
  return (
    <div
      className={`rounded-[14px] border-t-4 bg-[#f1f7fb] px-[18px] py-[20px] text-center ${
        stat.tone === "secondary" ? "border-secondary" : "border-primary"
      }`}
    >
      <p className={`${montserrat.className} text-[38px] font-extrabold leading-[1.05] text-primary tablet:text-[46px] desktop:text-[56px]`}>
        {stat.pre?.[lang] && <small className="mr-[6px] align-middle text-[0.42em] font-bold text-heading">{stat.pre[lang]}</small>}
        {plus ? stat.value.slice(0, -1) : stat.value}
        {plus && <sup className="text-[0.5em]">+</sup>}
        {stat.unit?.[lang] && <small className="ml-[4px] align-middle text-[0.38em] font-bold text-heading">{stat.unit[lang]}</small>}
      </p>
      <p className="mt-[6px] text-[15px] font-bold leading-[1.5] text-heading">{pick(lang, stat.caption)}</p>
    </div>
  );
}

export default async function Page() {
  // Same language rule as the rest of the site (middleware sets "seats-lang" from ?lang=ja|en)
  const cookie = (await cookies()).get(LANG_COOKIE)?.value ?? "";
  const lang: Lang = isLang(cookie) ? cookie : "en";
  // Editable in admin → Pages → "S.E.A.T.S Inc. IN NUMBERS"
  const { IN_NUMBERS: c } = await getPage("in-numbers");

  return (
    <div className="pb-[70px]">
      <header className="pt-[60px] text-center tablet:pt-[90px]">
        <div className="container-site">
          <p className={`${montserrat.className} text-[13px] font-extrabold tracking-[0.2em] text-secondary`}>{pick(lang, c.eyebrow)}</p>
          <CompanyTitle className="mt-[12px]">{pick(lang, c.title)}</CompanyTitle>
          <p className="mx-auto mt-[22px] max-w-[620px] text-[15px] leading-[1.8]">{pick(lang, c.lead)}</p>
        </div>
      </header>

      <div className="container-site">
        <div className="mx-auto mt-[40px] max-w-[960px]">
          {c.SECTIONS.map((section) => (
            <section key={section.label} className="border-b border-[#d6e4ef] py-[32px] last:border-b-0">
              <h2 className="mb-[18px] flex items-center gap-[10px]">
                <StatIcon name={section.icon} className="size-[30px] shrink-0 text-primary" />
                <span className={`${montserrat.className} shrink-0 text-[15px] font-extrabold tracking-[0.14em] text-primary`}>
                  {section.label}
                </span>
                <span aria-hidden className="h-[2px] w-[40px] shrink-0 bg-secondary" />
                <span aria-hidden className="h-[2px] flex-1 bg-[#d6e4ef]" />
              </h2>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-[14px]">
                {section.items.map((stat, i) => (
                  <StatCard key={`${section.label}-${i}`} stat={stat} lang={lang} />
                ))}
              </div>

              {section.bar && (
                <div
                  role="img"
                  aria-label={section.bar.segments.map((s) => `${pick(lang, s.label)} ${s.percent}%`).join(", ")}
                  className="mt-[14px] flex h-[34px] overflow-hidden rounded-full text-[14px] font-bold text-white"
                >
                  {section.bar.segments.map((s) => (
                    <div
                      key={s.label.en}
                      style={{ width: `${s.percent}%` }}
                      className={`flex items-center justify-center ${s.tone === "secondary" ? "bg-secondary text-heading" : "bg-primary"}`}
                    >
                      {pick(lang, s.label)} {s.percent}%
                    </div>
                  ))}
                </div>
              )}

              {section.groups?.map((group, g) => (
                <div key={`${section.label}-group-${g}`} className="mt-[18px]">
                  {group.label?.[lang] && (
                    <p className="mb-[10px] text-center text-[13px] font-bold tracking-[0.08em] text-[#55677b]">{group.label[lang]}</p>
                  )}
                  <div className="flex flex-wrap justify-center gap-[8px]">
                    {group.items.map((item, i) => (
                      <span key={`${item.en}-${i}`} className={`${PILL[group.style] ?? PILL.outline} ${group.style === "brand" ? montserrat.className : ""}`}>
                        {pick(lang, item)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {section.note && <p className="mt-[14px] text-center text-[14px] leading-[1.8]">{pick(lang, section.note)}</p>}
            </section>
          ))}

          <div className="mt-[30px] flex justify-center">
            <a href={c.cta.href} className="btn-primary text-[16px]">
              {pick(lang, c.cta.label)}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
