// "S.E.A.T.S Inc. IN NUMBERS" (数字で知る S.E.A.T.S Inc.) — the recruiting infographic page linked
// from the Japanese recruiting LP (/jp/).
//
// Source: Yumemi-san's mockup of 2026-12-11 (a standalone HTML file), used for the content and the
// order of the sections only — the page itself is built with this site's components and design
// tokens. Every figure below must be confirmed by HR before the page goes live.
import type { L } from "@/content/site";
import { FACTS } from "@/content/pages/overview";

/** One big number: the value, an optional word before it (約) and unit after it (名). */
export type Stat = {
  /** Digits only; a trailing "+" is rendered as a superscript */
  value: string;
  pre?: L;
  unit?: L;
  caption: L;
  /** Card top border: blue by default, lime for the accent cards in the mockup */
  tone?: "primary" | "secondary";
};

/** A row of pills (brand logos, business areas, countries, transport modes). */
export type ChipGroup = {
  label?: L;
  /** brand = lime pill, chip = blue pill, outline = light bordered pill */
  style: "brand" | "chip" | "outline";
  items: L[];
};

export type StatSection = {
  /** Icon shown next to the section label (see StatIcon) */
  icon: string;
  label: string;
  items: Stat[];
  groups?: ChipGroup[];
  /** Split bar under the cards, e.g. the women / men ratio */
  bar?: { segments: { label: L; percent: number; tone: "primary" | "secondary" }[] };
  note?: L;
};

// Two figures also live on Overview → Company facts. Take their text from there so the defaults on
// the two pages can never disagree; the admin can still override them on this page.
const factText = (labelEn: string) => FACTS.find((f) => f.label.en === labelEn)?.value.en ?? "";
const firstNumber = (s: string) => s.match(/\d[\d,]*/)?.[0] ?? "";

const FOUNDED_YEAR = firstNumber(factText("Date Established")) || "2013";
const MEMBER_COUNT = firstNumber(factText("Number of Employees")) || "100";

export const IN_NUMBERS = {
  eyebrow: { en: "S.E.A.T.S Inc. IN NUMBERS", ja: "S.E.A.T.S Inc. IN NUMBERS" } as L,
  title: { en: "S.E.A.T.S Inc. in numbers", ja: "数字で知る S.E.A.T.S Inc." } as L,
  lead: {
    en: "A quick look at who we are and what we do, told in figures.",
    ja: "私たちの会社を、数字でご紹介します。",
  } as L,
  /** Link back to the Japanese recruiting site */
  cta: {
    label: { en: "Back to the recruiting page", ja: "採用ページを見る" } as L,
    href: "/jp/",
  },
  SECTIONS: [
    {
      icon: "clock",
      label: "HISTORY",
      items: [{ value: FOUNDED_YEAR, unit: { en: "", ja: "年" }, caption: { en: "Founded", ja: "創業" } }],
    },
    {
      icon: "users",
      label: "MEMBER",
      items: [
        {
          value: MEMBER_COUNT,
          pre: { en: "approx.", ja: "約" },
          unit: { en: "", ja: "名" },
          caption: { en: "team members", ja: "のメンバー" },
        },
        {
          value: "4",
          unit: { en: "", ja: "名" },
          caption: { en: "Japanese members (+ a few interns at all times)", ja: "日本人メンバー（＋常時インターン数名）" },
          tone: "secondary",
        },
        {
          value: "60",
          unit: { en: "%", ja: "%" },
          caption: { en: "women", ja: "女性比率" },
        },
      ],
      bar: {
        segments: [
          { label: { en: "Women", ja: "女" }, percent: 60, tone: "primary" },
          { label: { en: "Men", ja: "男" }, percent: 40, tone: "secondary" },
        ],
      },
      note: {
        en: "Our members come from a wide range of nationalities and backgrounds.",
        ja: "国籍や性別を問わず、様々なメンバーが活躍しています。",
      },
    },
    {
      icon: "building",
      label: "BUSINESS",
      items: [
        { value: "4", unit: { en: "", ja: "つ" }, caption: { en: "business brands", ja: "の事業ブランド" } },
        { value: "7", unit: { en: "", ja: "つ" }, caption: { en: "business areas", ja: "の事業領域" }, tone: "secondary" },
      ],
      groups: [
        {
          label: { en: "Business brands", ja: "事業ブランド" },
          style: "brand",
          items: [
            { en: "LOKA Japanese Foods & Beverage", ja: "LOKA Japanese Foods & Beverage" },
            { en: "PISA FOOD RETAIL", ja: "PISA FOOD RETAIL" },
            { en: "S.E.A.T.S Farm", ja: "S.E.A.T.S Farm" },
            { en: "NOVA MARKETING", ja: "NOVA MARKETING" },
          ],
        },
        {
          label: { en: "Business areas", ja: "事業領域" },
          style: "chip",
          items: [
            { en: "Import", ja: "輸入" },
            { en: "Export", ja: "輸出" },
            { en: "Distribution", ja: "流通" },
            { en: "Production", ja: "生産" },
            { en: "E-commerce", ja: "ECサイト" },
            { en: "Retail stores", ja: "直営小売店" },
            { en: "Media creation", ja: "メディアクリエイション" },
          ],
        },
      ],
      note: { en: "There are opportunities to work across a wide range of businesses.", ja: "様々な事業に携わるチャンスがあります。" },
    },
    {
      icon: "globe",
      label: "GLOBAL",
      items: [{ value: "5", unit: { en: "countries", ja: "カ国" }, caption: { en: "we trade with", ja: "との取引" }, tone: "secondary" }],
      groups: [
        {
          style: "outline",
          items: [
            { en: "Japan", ja: "日本" },
            { en: "Thailand", ja: "タイ" },
            { en: "Vietnam", ja: "ベトナム" },
            { en: "Malaysia", ja: "マレーシア" },
            { en: "United States", ja: "アメリカ" },
          ],
        },
      ],
      note: {
        en: "Trade records with Japan, Thailand, Vietnam, Malaysia and the United States. We connect the world with Cambodia.",
        ja: "日本、タイ、ベトナム、マレーシア、アメリカとの取引実績。世界とカンボジアを繋ぎます。",
      },
    },
    {
      icon: "box",
      label: "PRODUCTS",
      items: [{ value: "800+", unit: { en: "", ja: "種類" }, caption: { en: "products handled", ja: "の取扱商品" } }],
    },
    {
      icon: "truck",
      label: "LOGISTICS",
      items: [{ value: "3", unit: { en: "", ja: "つ" }, caption: { en: "logistics networks", ja: "の物流ネットワーク" }, tone: "secondary" }],
      groups: [
        {
          style: "outline",
          items: [
            { en: "Land (truck)", ja: "陸（トラック）" },
            { en: "Sea (container ship)", ja: "海（コンテナ船）" },
            { en: "Air (air freight)", ja: "空（空輸便）" },
          ],
        },
      ],
      note: { en: "A logistics network built on land, sea and air.", ja: "陸・海・空を駆使した物流を構築。" },
    },
    {
      icon: "leaf",
      label: "FARM",
      items: [
        { value: "6.5", unit: { en: "ha", ja: "ha" }, caption: { en: "own farm", ja: "の自社農園" } },
        { value: "9", unit: { en: "", ja: "棟" }, caption: { en: "greenhouses", ja: "のネットハウス" }, tone: "secondary" },
        { value: "100,000+", unit: { en: "", ja: "枚" }, caption: { en: "shiso leaves produced monthly", ja: "大葉を月間生産" } },
      ],
    },
    {
      icon: "star",
      label: "EXPERIENCE",
      items: [
        {
          value: "10,000",
          unit: { en: "", ja: "個" },
          caption: { en: "own products sold at Expo 2025 Osaka, Kansai", ja: "大阪・関西万博で自社商品を販売" },
        },
        { value: "600+", unit: { en: "", ja: "社" }, caption: { en: "clients to date", ja: "累計クライアント" }, tone: "secondary" },
        {
          value: "10,000+",
          unit: { en: "", ja: "人" },
          caption: { en: "own e-commerce customers to date", ja: "累計 自社ECユーザー" },
        },
      ],
      note: {
        en: "Our own product — Kampot pepper, fresh pepper in brine — drew attention on social media, started selling in the United States, and keeps growing in Japan and abroad.",
        ja: "自社商品「カンボットペッパー生胡椒の塩漬け」はSNSで話題を呼び、アメリカでの販売も開始するなど国内外で売り上げを伸ばしています。",
      },
    },
  ] as StatSection[],
};
