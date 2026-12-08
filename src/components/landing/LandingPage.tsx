"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Receipt,
  ArrowRight,
  Check,
  Menu,
  X,
  Lock,
  Globe,
  Shield,
  FileText,
  CreditCard,
  BadgeCheck,
  Play,
} from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";
import { ChatBot } from "./ChatBot";

/* ───────────── общи малки части ───────────── */

/** 12 400,00 € - винаги с разделител за хилядите (bg-BG го пропуска под 5 цифри) */
function fmt(n: number) {
  const [i, d] = n.toFixed(2).split(".");
  return `${i.replace(/\B(?=(\d{3})+(?!\d))/g, " ")},${d} €`;
}

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";

const btnPrimary =
  "group inline-flex items-center justify-center gap-2 rounded-xl bg-ti-teal px-6 py-3.5 text-base font-semibold text-ti-paper shadow-[0_2px_0_var(--color-ti-teal-deep)] transition-all duration-200 hover:bg-ti-teal-deep hover:-translate-y-px active:translate-y-px active:shadow-none";

const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-ti-ink/25 px-6 py-3.5 text-base font-medium text-ti-ink transition-colors hover:border-ti-ink/60 hover:bg-ti-paper-2";

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="TravelInvoices">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${
          light ? "bg-ti-paper" : "bg-ti-teal"
        }`}
      >
        <Receipt className={`h-5 w-5 ${light ? "text-ti-teal" : "text-ti-paper"}`} />
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">
        TravelInvoices
      </span>
    </Link>
  );
}

/* ───────────── навигация ───────────── */

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "Как работи", href: "#how-it-works" },
    { label: "Въпроси", href: "#faq" },
    { label: "Цени", href: "#pricing" },
    { label: "Функции", href: "#features" },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? "border-b border-ti-line bg-ti-paper/90 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <div className={wrap}>
        <div className="flex h-16 items-center justify-between">
          <Logo />

          <nav className="hidden items-center gap-8 md:flex" aria-label="Основна навигация">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-[15px] text-ti-soft transition-colors hover:text-ti-ink"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-[15px] font-medium text-ti-ink transition-colors hover:bg-ti-paper-2"
            >
              Вход
            </Link>
            <Link href="#pricing" className={`${btnPrimary} !px-5 !py-2.5 !text-[15px]`}>
              Започни безплатно
            </Link>
          </div>

          <button
            className="-mr-2 p-2 md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Затвори менюто" : "Отвори менюто"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden md:hidden"
            >
              <div className="space-y-1 pb-5 pt-1">
                {navLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-3 text-base text-ti-ink hover:bg-ti-paper-2"
                  >
                    {l.label}
                  </a>
                ))}
                <div className="flex gap-3 pt-3">
                  <Link href="/login" className={`${btnGhost} flex-1 !py-3`}>
                    Вход
                  </Link>
                  <a
                    href="#pricing"
                    onClick={() => setMobileOpen(false)}
                    className={`${btnPrimary} flex-1 !py-3`}
                  >
                    Безплатно
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

/* ───────────── hero: протоколът, който се попълва сам ───────────── */

function Money({ value, delay, reduce }: { value: number; delay: number; reduce: boolean }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const dur = 900;
      const tick = (now: number) => {
        const p = Math.min((now - start) / dur, 1);
        setN(value * (1 - Math.pow(1 - p, 4)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay * 1000);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [value, delay, reduce]);

  return (
    <span className="tnum">
      {fmt(reduce ? value : n)}
    </span>
  );
}

function ProtocolPaper() {
  const reduce = !!useReducedMotion();
  const d = (s: number) => (reduce ? 0 : s);

  const rowIn = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, x: -14 },
    animate: { opacity: 1, x: 0 },
    transition: { delay: d(delay), duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  });

  const A = [
    ["Ф-ра 0000000889", "Семейство Петрови", 7200],
    ["Ф-ра 0000000890", "Група „Лято“", 5200],
  ] as const;
  const B = [
    ["Хотел Парадайз", "хотелско настаняване", 5600],
    ["Транс Лукс ООД", "транспорт", 4200],
  ] as const;

  return (
    <div className="relative mx-auto w-full min-w-0 max-w-[460px] lg:mx-0 lg:ml-auto">
      {/* PDF-ът, от който идват данните */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: -20, rotate: -8 }}
        animate={{ opacity: 1, y: 0, rotate: -4 }}
        transition={{ delay: d(0.2), duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="ti-paper-card absolute -left-3 -top-5 z-20 flex items-center gap-2 rounded-lg border border-ti-line px-3 py-2 text-xs sm:-left-8"
      >
        <FileText className="h-4 w-4 text-ti-clay" />
        <span className="font-medium text-ti-ink">Invoice_0000000889.pdf</span>
        <Check className="h-3.5 w-3.5 text-ti-sage" aria-hidden />
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 28, rotate: 1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0.6 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="ti-paper-card relative rounded-md border border-ti-line px-5 pb-6 pt-7 sm:px-7"
        aria-label="Примерен протокол за марж"
        role="img"
      >
        <div className="mb-5 flex items-baseline justify-between border-b border-ti-ink/80 pb-3">
          <div>
            <p className="font-display text-lg font-semibold leading-none text-ti-ink">
              Протокол № 24
            </p>
            <p className="mt-1.5 text-xs text-ti-soft">обща туристическа услуга · чл. 136–141 ЗДДС</p>
          </div>
          <p className="text-xs text-ti-soft">примерни данни</p>
        </div>

        <PaperSection title="А · Получени суми" rows={A.map(([a, b, v]) => [a, b, v])} base={0.7} rowIn={rowIn} reduce={reduce} totalLabel="Общо получени" total={12400} totalDelay={1.5} />
        <PaperSection title="Б · Платени суми" rows={B.map(([a, b, v]) => [a, b, v])} base={1.6} rowIn={rowIn} reduce={reduce} totalLabel="Общо платени" total={9800} totalDelay={2.4} />

        <motion.div
          {...rowIn(2.7)}
          className="mt-5 rounded bg-ti-paper-2 px-4 py-3.5"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-ti-teal">
            В · ДДС по маржов метод
          </p>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ti-soft">Марж</dt>
              <dd className="font-semibold text-ti-ink"><Money value={2600} delay={d(2.9)} reduce={reduce} /></dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ti-soft">Данъчна основа</dt>
              <dd className="text-ti-ink"><Money value={2166.67} delay={d(3.05)} reduce={reduce} /></dd>
            </div>
            <div className="flex justify-between border-t border-ti-line pt-1.5">
              <dt className="text-ti-soft">ДДС 20%</dt>
              <dd className="font-semibold text-ti-ink"><Money value={433.33} delay={d(3.2)} reduce={reduce} /></dd>
            </div>
          </dl>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: d(3.7) }}
          className="ti-stamp pointer-events-none absolute -bottom-4 -right-2 rounded-md border-[3px] border-ti-sage px-3 py-1 font-display text-sm font-bold uppercase tracking-[0.18em] text-ti-sage sm:-right-5"
          style={{ animationDelay: reduce ? "0s" : "3.7s" }}
        >
          Готово
        </motion.div>
      </motion.div>
    </div>
  );
}

function PaperSection({
  title,
  rows,
  base,
  rowIn,
  reduce,
  totalLabel,
  total,
  totalDelay,
}: {
  title: string;
  rows: (string | number)[][];
  base: number;
  rowIn: (delay: number) => object;
  reduce: boolean;
  totalLabel: string;
  total: number;
  totalDelay: number;
}) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ti-teal">{title}</p>
      {rows.map((r, i) => (
        <motion.div
          key={String(r[0])}
          {...(rowIn(base + i * 0.3) as object)}
          className="flex items-baseline justify-between gap-3 border-b border-dashed border-ti-line py-2 text-sm"
        >
          <span className="min-w-0 truncate">
            <span className="font-medium text-ti-ink">{r[0]}</span>
            <span className="ml-2 text-ti-soft">{r[1]}</span>
          </span>
          <span className="tnum shrink-0 text-ti-ink">
            {fmt(Number(r[2]))}
          </span>
        </motion.div>
      ))}
      <div className="flex justify-between pt-2 text-sm font-semibold text-ti-ink">
        <span>{totalLabel}</span>
        <Money value={total} delay={reduce ? 0 : totalDelay} reduce={reduce} />
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden pb-20 pt-28 sm:pt-36 lg:pb-28">
      <div className={`${wrap} grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10`}>
        <div className="min-w-0">
          {/* Заглавието е самият механизъм (както при StayDesk): какво правите и какво получавате. */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-[2.5rem] font-semibold leading-[1.08] tracking-[-0.02em] text-ti-ink sm:text-5xl lg:text-[3.5rem]"
          >
            Качвате PDF фактурата и <span className="ti-mark">протоколът за марж е готов.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-ti-soft"
          >
            Софтуерът чете номера, датата и сумата. Вие избирате дали фактурата е приход
            (Раздел А) или разход (Раздел Б), а Раздел В с маржа, данъчната основа и ДДС се
            смята сам. Изтегляте протокола в Excel или PDF.
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-5 flex max-w-xl items-start gap-3 text-base font-medium leading-snug text-ti-ink"
          >
            <span
              aria-hidden
              className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ti-sage/20 text-ti-sage"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            Работи в браузъра. Без инсталация, а счетоводителят получава познат Excel или PDF.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <Link href="#start" className={btnPrimary}>
              Започни 14-дневен безплатен тест
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#demo" className={btnGhost}>
              <Play className="h-4 w-4 text-ti-clay" />
              Виж демо
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-4 max-w-xl text-sm leading-relaxed text-ti-soft"
          >
            Тестът е с пълен достъп. Картата се въвежда при регистрация, но не се таксува през
            първите 14 дни, а отказът е с един клик.
          </motion.p>
        </div>

        <ProtocolPaper />
      </div>
    </section>
  );
}

/* ───────────── как работи + видео ───────────── */

const howItWorks: [string, string][] = [
  ["Качвате PDF фактурата", "Плъзнете файла в браузъра. Без инсталация и без настройки."],
  [
    "Софтуерът извлича данните",
    "Номер на документа, дата и стойност. Преглеждате и коригирате всичко преди записване.",
  ],
  [
    "Избирате протокол и вид",
    "Приходната фактура отива в Раздел А, разходната в Раздел Б, комисионната в отделен протокол.",
  ],
  [
    "Раздел В се смята сам",
    "Марж, данъчна основа и ДДС по маржовия метод (чл. 136–141 ЗДДС). Без калкулатор.",
  ],
  ["Изтегляте протокола", "В Excel или PDF, по стандартната бланка, готов за счетоводителя."],
  [
    "Фактурите идват и от имейла",
    "Свържете Gmail, Abv.bg или Outlook и системата намира фактурите в прикачените файлове и ги подрежда по контрагент и месец.",
  ],
];

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16`}>
        <div>
          <ScrollReveal>
            <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-ti-ink sm:text-4xl">
              Как работи
            </h2>
            <p className="mt-4 max-w-[50ch] text-lg leading-relaxed text-ti-soft">
              От PDF фактурата до готовия протокол. Нищо не инсталирате и нищо не преписвате.
            </p>
          </ScrollReveal>
          <ol className="mt-8 space-y-5">
            {howItWorks.map(([t, d], i) => (
              <ScrollReveal key={t} delay={(i % 3) * 0.05}>
                <li className="flex gap-3.5">
                  <Check className="mt-[5px] h-4 w-4 shrink-0 text-ti-sage" aria-hidden />
                  <div>
                    <p className="font-semibold leading-snug text-ti-ink">{t}</p>
                    <p className="mt-0.5 text-[15px] leading-relaxed text-ti-soft">{d}</p>
                  </div>
                </li>
              </ScrollReveal>
            ))}
          </ol>
        </div>

        <ScrollReveal>
          <div id="demo" className="scroll-mt-24">
            <div className="relative aspect-video overflow-hidden rounded-xl border-[6px] border-ti-ink bg-ti-ink shadow-[0_30px_60px_-24px_rgb(0_0_0/0.45)]">
              <iframe
                src="https://www.youtube.com/embed/SVuwiuhDivg?rel=0&modestbranding=1"
                title="TravelInvoices: демо"
                allowFullScreen
                loading="lazy"
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-ti-soft">
              4-минутно демо от качването на фактурата до готовия протокол.{" "}
              <a
                href="https://app.supademo.com/demo/cmnppo0cf8er9aburzg3x5vo2"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ti-ink underline decoration-ti-ink/30 underline-offset-[5px] transition-colors hover:decoration-ti-ink"
              >
                Или го разгледайте стъпка по стъпка →
              </a>
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ───────────── за кого е ───────────── */

const problems = [
  "Преписвате номер, дата и сума от всяка фактура в Excel.",
  "Фактурите са пръснати по имейли, папки и хартия.",
  "Всеки месец смятате маржа и ДДС с калкулатор и се надявате да няма грешка.",
  "Агенцията праща фактурите късно, а счетоводителят чака преди срока.",
  "Не е ясно кои фактури вече са в протокола и кои още не.",
  "Поправката на една фактура значи преправяне на целия протокол.",
];

function ForWhomSection() {
  return (
    <section className="bg-ti-teal-deep text-ti-paper">
      <div className={`${wrap} py-20 sm:py-28`}>
        <ScrollReveal>
          <h2 className="max-w-[30ch] text-3xl font-semibold leading-[1.12] tracking-[-0.015em] sm:text-4xl">
            За агенции и счетоводители, които още правят протоколите на ръка
          </h2>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-ti-paper/80">
            TravelInvoices е за туристически агенции и туроператори, които работят по маржовия
            метод, и за счетоводителите, които ги обслужват. Агенцията качва фактурите, а
            счетоводителят получава готов протокол. Един клиент е за план Старт, много агенции за
            план Бизнес.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid items-start gap-12 md:grid-cols-[1fr_1.25fr] md:gap-16">
          <ScrollReveal>
            <p className="font-display text-[3.2rem] font-semibold leading-none tracking-[-0.03em] tnum md:text-[4.4rem]">
              23:40
            </p>
            <p className="mt-6 max-w-[30ch] font-display text-[1.35rem] font-medium leading-snug md:text-[1.6rem]">
              Последен ден от месеца. Седем фактури от хотели и превозвачи, един Excel и
              калкулатор. На осмата грешите и започвате отначало.
            </p>
            <p className="mt-5 max-w-[42ch] leading-relaxed text-ti-paper/80">
              Не защото не си разбирате от работата. А защото формулата е проста, а фактурите са
              много.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.08}>
            <h3 className="text-[17px] font-semibold">Познато ли ви е?</h3>
            <ul className="mt-4 divide-y divide-ti-paper/15 border-y border-ti-paper/15">
              {problems.map((p) => (
                <li key={p} className="flex items-start gap-3 py-3.5 leading-relaxed text-ti-paper/85">
                  <X className="mt-[5px] h-4 w-4 shrink-0 text-ti-clay-soft" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-6 font-semibold">
              TravelInvoices поема преписването и смятането, а вие само проверявате.
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────── ползи и възражения ───────────── */

const gains: [string, string][] = [
  [
    "Без преписване",
    "Номерът, датата и сумата се извличат от PDF файла. Вие само проверявате.",
  ],
  [
    "Без грешки в калкулатора",
    "Марж, данъчна основа и ДДС в Раздел В се смятат по една и съща формула във всеки протокол.",
  ],
  [
    "Фактурите на едно място",
    "Качени ръчно или намерени в имейла, наредени по контрагент и месец.",
  ],
  [
    "Готово за счетоводителя",
    "Excel или PDF по стандартната бланка. Агенцията качва, счетоводителят получава протокол.",
  ],
];

const objections: [string, string][] = [
  [
    "Имаме си Excel и работи.",
    "Excel остава: протоколът се изтегля в Excel по стандартната бланка. Само че не го пишете на ръка.",
  ],
  [
    "Верни ли са изчисленията?",
    "Следваме маржовия метод по чл. 136–141 ЗДДС и поддържаме протоколи „в ЕС“ (20%), „извън ЕС“ (0%) и смесени. Всяко извлечено число преглеждате и коригирате преди записване.",
  ],
  [
    "Ще разчете ли нашите фактури?",
    "Работи с PDF фактури от български и чуждестранни доставчици, и на чужди езици: хотели, превозвачи и др. Ако нещо е прочетено грешно, го поправяте преди записване.",
  ],
  [
    "Нямам време да уча нова програма.",
    "Плъзгате PDF, избирате протокол и вид. Без инсталация и без настройки. Демото е 4 минути.",
  ],
  [
    "Сигурни ли са данните ни?",
    "Криптирани са и се съхраняват в дата центрове в ЕС. Спазваме GDPR, а всеки потребител вижда само своите данни.",
  ],
  [
    "А ако не ни хареса?",
    "14 дни тест с пълен достъп, без дългосрочен договор. Отказвате се с един клик, а след първото плащане имате 30 дни гаранция.",
  ],
];

function GainsSection() {
  return (
    <section id="faq" className="scroll-mt-20 px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl rounded-[32px] border border-ti-line bg-card px-6 py-12 md:px-14 md:py-16">
        <ScrollReveal>
          <h2 className="max-w-[22ch] text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-ti-ink sm:text-4xl">
            Протоколи, които са готови, преди да ви потрябват
          </h2>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-ti-soft">
            Времето за преписване и калкулатор е време, което не е за клиентите ви. TravelInvoices
            дава на всяка фактура място в протокола още при качването.
          </p>
        </ScrollReveal>

        <dl className="mt-10 grid gap-x-12 gap-y-2 sm:grid-cols-2">
          {gains.map(([t, d]) => (
            <div key={t} className="flex gap-4 border-t border-ti-line py-6">
              <span
                aria-hidden
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ti-sage/25 text-ti-teal-deep"
              >
                <Check className="h-5 w-5" />
              </span>
              <div>
                <dt className="text-[18px] font-semibold leading-snug text-ti-ink">{t}</dt>
                <dd className="mt-2 leading-relaxed text-ti-soft">{d}</dd>
              </div>
            </div>
          ))}
        </dl>

        <p className="mt-6 max-w-[64ch] rounded-2xl bg-ti-sun/25 px-5 py-4 leading-relaxed text-ti-ink">
          Не обещаваме спестени часове, които не можем да докажем. Но при цена от 20 € на месец е
          достатъчно да ви спести един час в месеца, за да се изплати.
        </p>

        <h3 className="mt-14 font-display text-[1.25rem] font-medium tracking-[-0.02em] text-ti-ink md:text-[1.45rem]">
          Въпросите, които агенциите и счетоводителите ни задават най-често
        </h3>
        <div className="mt-6 grid gap-x-10 gap-y-8 rounded-[24px] bg-ti-paper-2 px-6 py-8 md:grid-cols-2 md:px-10 md:py-10">
          {objections.map(([q, a]) => (
            <div key={q}>
              <p className="font-display text-[1.2rem] font-semibold italic leading-snug text-ti-clay">
                „{q}“
              </p>
              <p className="mt-2 text-[15.5px] leading-relaxed text-ti-ink">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── цени ───────────── */

function PricingSection() {
  const plans = [
    {
      name: "Старт",
      originalPrice: "33",
      price: "20",
      savings: "−40%",
      description:
        "До 200 фактури и 50 протокола месечно. За малки агенции или счетоводители с 1-2 клиента.",
      features: [
        "До 200 фактури/месец",
        "До 50 протокола/месец",
        "AI извличане на данни от PDF",
        "Автоматичен марж и ДДС: Раздел А, Б, В",
        "Експорт в Excel и PDF, готово за счетоводителя",
        "Имейл интеграция: фактурите наредени по контрагент и месец",
      ],
      popular: true,
    },
    {
      name: "Бизнес",
      originalPrice: "80",
      price: "40",
      savings: "−50%",
      description:
        "Неограничени фактури и протоколи. За счетоводители с много агенции или големи туроператори.",
      features: [
        "Неограничени фактури",
        "Неограничени протоколи",
        "AI извличане на данни от PDF",
        "Автоматичен марж и ДДС: Раздел А, Б, В",
        "Експорт в Excel и PDF, готово за счетоводителя",
        "Имейл интеграция: фактурите наредени по контрагент и месец",
      ],
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="bg-ti-paper-2/60 py-20 sm:py-28">
      <div className={wrap}>
        <ScrollReveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-ti-ink sm:text-4xl lg:text-[2.75rem]">
              Колко струва
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ti-soft">
              Два плана, според броя фактури и протоколи. Първите 14 дни са безплатни, а настройка
              няма. Ако след първото плащане решите, че не е за вас, връщаме парите без въпроси.
            </p>
          </div>
        </ScrollReveal>

        <div className="mx-auto mt-14 grid max-w-4xl items-stretch gap-6 md:grid-cols-2">
          {plans.map((plan, i) => {
            const dark = plan.popular;
            return (
              <ScrollReveal key={plan.name} delay={i * 0.1} className="h-full">
                <div
                  className={`relative flex h-full flex-col rounded-2xl p-7 sm:p-9 ${
                    dark
                      ? "bg-ti-teal-deep text-ti-paper shadow-[0_30px_50px_-24px_oklch(0.31_0.06_195/0.7)]"
                      : "border border-ti-line bg-card text-ti-ink"
                  }`}
                >
                  {dark && (
                    <span className="absolute -top-3.5 left-7 rounded-full bg-ti-sun px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-ti-ink">
                      Най-популярен
                    </span>
                  )}

                  <h3 className="font-display text-2xl font-semibold">{plan.name}</h3>
                  <p className={`mt-2 text-[15px] leading-relaxed ${dark ? "text-ti-paper/80" : "text-ti-soft"}`}>
                    {plan.description}
                  </p>

                  <div className="mt-7">
                    <div className="mb-1 flex items-center gap-2 text-sm">
                      <span className={`tnum line-through ${dark ? "text-ti-paper/60" : "text-ti-soft"}`}>
                        {plan.originalPrice}€/мес
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          dark ? "bg-ti-sun text-ti-ink" : "bg-ti-clay-soft text-ti-ink"
                        }`}
                      >
                        {plan.savings}
                      </span>
                    </div>
                    <p className="flex items-baseline gap-1">
                      <span className="font-display text-6xl font-semibold tracking-tight tnum">
                        {plan.price}
                      </span>
                      <span className={`text-xl ${dark ? "text-ti-paper/80" : "text-ti-soft"}`}>€/месец</span>
                    </p>
                    <p className={`mt-2 text-sm font-medium ${dark ? "text-ti-sun" : "text-ti-sage"}`}>
                      14 дни безплатно
                    </p>
                  </div>

                  <ul className="mt-7 flex-1 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex gap-2.5 text-[15px]">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-ti-sun" : "text-ti-teal"}`}
                          aria-hidden
                        />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/login"
                    className={`mt-8 block rounded-xl py-3.5 text-center text-base font-semibold transition-all hover:-translate-y-px ${
                      dark
                        ? "bg-ti-paper text-ti-teal-deep shadow-[0_2px_0_oklch(0.8_0.03_85)] hover:bg-white"
                        : "bg-ti-teal text-ti-paper shadow-[0_2px_0_var(--color-ti-teal-deep)] hover:bg-ti-teal-deep"
                    }`}
                  >
                    Започни безплатен тест
                  </Link>
                  <p
                    className={`mt-3 flex items-center justify-center gap-1.5 text-xs ${
                      dark ? "text-ti-paper/75" : "text-ti-soft"
                    }`}
                  >
                    <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    30 дни гаранция: връщаме парите без въпроси
                  </p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal>
          <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-ti-soft">
            <li className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" aria-hidden /> Сигурно плащане чрез Stripe
            </li>
            <li className="flex items-center gap-2">
              <Shield className="h-4 w-4" aria-hidden /> 30 дни гаранция за връщане
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4" aria-hidden /> Откажете се по всяко време
            </li>
            <li className="flex items-center gap-2 font-medium text-ti-ink">
              <BadgeCheck className="h-4 w-4 text-ti-clay" aria-hidden /> Проверено от практикуващи счетоводители
            </li>
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ───────────── старт: какво включва тестът ───────────── */

const trialIncludes = [
  "пълен достъп до всички функции",
  "извличане на данни от PDF фактури",
  "протоколи „в ЕС“, „извън ЕС“ и смесени",
  "експорт в Excel и PDF",
  "имейл интеграция за фактурите",
  "отказ с един клик от настройките",
];

function StartSection() {
  return (
    <section id="start" className="scroll-mt-20 bg-ti-teal-deep text-ti-paper">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <ScrollReveal>
            <h2 className="max-w-[20ch] text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-4xl lg:text-[2.5rem]">
              Опитайте с вашите фактури. 14 дни безплатно
            </h2>
            <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-ti-paper/80">
              Качете реални фактури и вижте как изглежда протоколът, преди да платите нещо.
            </p>
            <ul className="mt-8 divide-y divide-ti-paper/15 border-y border-ti-paper/15">
              {trialIncludes.map((x) => (
                <li key={x} className="flex items-center gap-3 py-2.5">
                  <Check className="h-4 w-4 shrink-0 text-ti-sun" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-5 max-w-[48ch] text-[15px] leading-relaxed text-ti-paper/75">
              Картата се въвежда при регистрация, но не се таксува през първите 14 дни. Ако не
              направите нищо, абонаментът продължава автоматично от 20 € на месец.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="ti-paper-card rounded-2xl p-7 text-ti-ink sm:p-9">
              <p className="font-display text-2xl font-semibold leading-tight">
                Гаранция „Без въпроси“
              </p>
              <p className="mt-3 leading-relaxed text-ti-soft">
                Ако след първото плащане решите, че TravelInvoices не е за вас, връщаме парите
                без въпроси. Имате 30 дни.
              </p>
              <Link href="/login" className={`${btnPrimary} mt-7 w-full`}>
                Започни 14-дневен безплатен тест
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <p className="mt-4 text-center text-sm text-ti-soft">
                Без дългосрочен договор &middot; Откажете се по всяко време
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────── какво има вътре (подробности накрая) ───────────── */

const protocolTypes: [string, string, string][] = [
  ["В ЕС", "ДДС 20%", "За услуги, предоставени в Европейския съюз."],
  ["Извън ЕС", "ДДС 0%", "За услуги, предоставени извън Европейския съюз."],
  ["Смесен", "ставка за всяка фактура", "За услуги и в, и извън ЕС в един протокол."],
];

function InsideSection() {
  return (
    <section id="features" className="scroll-mt-20 px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl rounded-[32px] border border-ti-line bg-card px-6 py-12 md:px-14 md:py-16">
        <ScrollReveal>
          <h2 className="max-w-[24ch] text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-ti-ink sm:text-4xl">
            Протоколи за всяка ситуация по маржовия метод
          </h2>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-ti-soft">
            Не е нужно да знаете наизуст къде какво отива. Избирате вида протокол, а Раздели А, Б и
            В се подреждат по чл. 136–141 ЗДДС.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {protocolTypes.map(([name, rate, desc], i) => (
            <ScrollReveal key={name} delay={i * 0.08}>
              <div className="h-full rounded-2xl border border-ti-line bg-ti-paper-2 p-6">
                <p className="font-display text-xl font-semibold text-ti-ink">{name}</p>
                <p className="mt-1 text-sm font-semibold text-ti-clay tnum">{rate}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-ti-soft">{desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ti-soft">
          <li className="flex items-center gap-2">
            <Lock className="h-4 w-4" aria-hidden /> Криптирани данни в дата центрове в ЕС
          </li>
          <li className="flex items-center gap-2">
            <Shield className="h-4 w-4" aria-hidden /> GDPR
          </li>
          <li className="flex items-center gap-2">
            <Globe className="h-4 w-4" aria-hidden /> Фактури на чужди езици
          </li>
        </ul>
      </div>
    </section>
  );
}

/* ───────────── футър ───────────── */

function Footer() {
  const linkCls = "transition-colors hover:text-ti-ink";
  return (
    <footer className="border-t border-ti-line bg-ti-paper-2/60 py-14">
      <div className={wrap}>
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ti-soft">
              AI-базиран инструмент за управление на фактури и протоколи по ЗДДС маржов метод.
              Създаден за туристически агенции и техните счетоводители.
            </p>
            <div className="mt-5 flex items-center gap-5 text-sm text-ti-soft">
              <span className="flex items-center gap-1.5"><Globe className="h-4 w-4" aria-hidden />EU дата центрове</span>
              <span className="flex items-center gap-1.5"><Shield className="h-4 w-4" aria-hidden />GDPR</span>
              <span className="flex items-center gap-1.5"><Lock className="h-4 w-4" aria-hidden />SSL</span>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold text-ti-ink">Продукт</h4>
            <ul className="space-y-2.5 text-sm text-ti-soft">
              <li><a href="#features" className={linkCls}>Функции</a></li>
              <li><a href="#pricing" className={linkCls}>Цени</a></li>
              <li><a href="#demo" className={linkCls}>Демо</a></li>
              <li><a href="#faq" className={linkCls}>Въпроси</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold text-ti-ink">Правни</h4>
            <ul className="space-y-2.5 text-sm text-ti-soft">
              <li><Link href="/terms" className={linkCls}>Условия за ползване</Link></li>
              <li><Link href="/privacy" className={linkCls}>Политика за поверителност</Link></li>
              <li><Link href="/cookies" className={linkCls}>Бисквитки</Link></li>
            </ul>
            <h4 className="mb-3 mt-6 text-sm font-semibold text-ti-ink">Контакти</h4>
            <a href="mailto:support@travelinvoices.com" className={`text-sm text-ti-soft ${linkCls}`}>
              support@travelinvoices.com
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-ti-line pt-8 text-sm text-ti-soft sm:flex-row sm:items-center">
          <div>
            <span>&copy; 2026 СЛАМАР ЕООД. Всички права запазени.</span>
            <span className="mt-1 block text-xs">
              ЕИК: 208287248 | гр. Черноморец, м. Аклади, ет. 2, ап. 222
            </span>
          </div>
          <span>Сигурна платформа с EU хостинг</span>
        </div>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="ti-warm min-h-screen">
      <Navbar />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <ForWhomSection />
        <GainsSection />
        <PricingSection />
        <StartSection />
        <InsideSection />
      </main>
      <Footer />
      <ChatBot />
    </div>
  );
}
