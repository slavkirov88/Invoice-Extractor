"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Receipt,
  ArrowRight,
  Check,
  ChevronDown,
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
import { AnimatedCounter } from "./AnimatedCounter";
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

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-ti-clay">
      {children}
    </p>
  );
}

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
    { label: "Функции", href: "#features" },
    { label: "Как работи", href: "#how-it-works" },
    { label: "Цени", href: "#pricing" },
    { label: "Въпроси", href: "#faq" },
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
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 text-sm font-semibold uppercase tracking-[0.14em] text-ti-clay"
          >
            За туристически агенции и техните счетоводители
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-[2.5rem] font-semibold leading-[1.08] tracking-[-0.02em] text-ti-ink sm:text-5xl lg:text-[3.5rem]"
          >
            Протоколите за марж се пишат{" "}
            <span className="ti-mark">сами</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-ti-soft"
          >
            Качвате PDF фактура, а ние извличаме данните и генерираме протокол по{" "}
            <span className="font-medium text-ti-ink">ЗДДС маржов метод</span> за
            секунди. Без преписване, без калкулатор, без нощен Excel.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <Link href="#pricing" className={btnPrimary}>
              Започни 14-дневен безплатен тест
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#demo" className={btnGhost}>
              <Play className="h-4 w-4 text-ti-clay" />
              Виж демо
            </a>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ti-soft"
          >
            {["14 дни безплатно", "30 дни гаранция за парите", "От 20 €/месец след теста"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-ti-sage" aria-hidden />
                {t}
              </li>
            ))}
          </motion.ul>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-6 flex items-center gap-2 text-sm font-medium text-ti-ink"
          >
            <BadgeCheck className="h-5 w-5 text-ti-clay" aria-hidden />
            Изчисленията са проверени от практикуващи счетоводители
          </motion.p>
        </div>

        <ProtocolPaper />
      </div>
    </section>
  );
}

/* ───────────── числа ───────────── */

function StatsBar() {
  const stats = [
    { node: <AnimatedCounter end={20} suffix="+" />, label: "часа спестени месечно" },
    { node: <AnimatedCounter end={99} suffix="%" />, label: "точност на AI извличане" },
    { node: <AnimatedCounter end={30} suffix=" сек" />, label: "от PDF до протокол" },
    { node: <>ЗДДС</>, label: "съобразен с маржов метод" },
  ];
  return (
    <section className="border-y border-ti-line bg-ti-paper-2/60">
      <dl className={`${wrap} grid grid-cols-2 divide-ti-line py-10 md:grid-cols-4 md:divide-x`}>
        {stats.map((s, i) => (
          <div key={i} className="px-4 py-3 text-center md:py-0">
            <dt className="font-display text-4xl font-semibold tracking-tight text-ti-teal tnum sm:text-5xl">
              {s.node}
            </dt>
            <dd className="mt-1.5 text-sm text-ti-soft">{s.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ───────────── проблем ───────────── */

function ProblemSection() {
  const problems = [
    {
      title: "15–30 часа на месец",
      desc: "толкова губите за ръчно въвеждане на фактури и съставяне на протоколи.",
    },
    {
      title: "Чести грешки",
      desc: "ръчното изчисление на маржа и ДДС води до грешки и ревизии от НАП.",
    },
    {
      title: "Хаос от документи",
      desc: "фактури по имейли, Excel таблици, хартиени документи, разпилени навсякъде и трудно за проследяване.",
    },
  ];

  return (
    <section className="py-20 sm:py-28">
      <div className={`${wrap} grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20`}>
        <ScrollReveal>
          <Eyebrow>Познато ли ви е?</Eyebrow>
          <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-ti-ink sm:text-4xl lg:text-[2.75rem]">
            Краят на месеца не трябва да е <span className="ti-mark">кошмар</span>
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ti-soft">
            Туристическите агенции и техните счетоводители все още управляват
            фактурите ръчно. Резултатът: загубено време, грешки и стрес при
            данъчни проверки.
          </p>
        </ScrollReveal>

        <ol className="divide-y divide-ti-line border-y border-ti-line">
          {problems.map((p, i) => (
            <ScrollReveal key={p.title} delay={i * 0.08}>
              <li className="grid grid-cols-[3rem_1fr] gap-4 py-7 sm:grid-cols-[4rem_1fr]">
                <span className="font-display text-3xl font-semibold text-ti-clay tnum sm:text-4xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-ti-ink sm:text-2xl">{p.title}</h3>
                  <p className="mt-1.5 text-base leading-relaxed text-ti-soft">{p.desc}</p>
                </div>
              </li>
            </ScrollReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── функции ───────────── */

function FeaturesSection() {
  const features = [
    {
      title: "AI извличане на данни",
      desc: "Специализираният ни софтуер автоматично разчита PDF фактурите ви: номер, дата, сума. Без ръчно въвеждане.",
    },
    {
      title: "Автоматични ДДС изчисления",
      desc: "Маржът, данъчната основа и ДДС се изчисляват автоматично по ЗДДС маржов метод. Раздел В е готов.",
    },
    {
      title: "Експорт в Excel и PDF",
      desc: "Изтеглете протоколите си в Excel или PDF с едно кликване. Готови за предаване на счетоводител или НАП.",
    },
    {
      title: "Имейл интеграция",
      desc: "Свържете Gmail, Abv.bg, Outlook и др., а системата автоматично открива фактури в прикачените файлове и ги организира по контрагент и месец. Край на ръчното изтегляне.",
    },
    {
      title: "Drag & Drop качване",
      desc: "Просто плъзнете PDF файла в браузъра. Без сложни настройки, без инсталации.",
    },
    {
      title: "Сигурност на данните",
      desc: "Данните ви са криптирани и съхранявани в ЕС. GDPR съвместимост. Всеки потребител вижда само своите данни.",
    },
    {
      title: "Бързодействие",
      desc: "От качване на PDF до готов протокол за под 30 секунди. Обработете стотици фактури за минути.",
    },
  ];

  return (
    <section id="features" className="bg-ti-paper-2/60 py-20 sm:py-28">
      <div className={`${wrap} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ScrollReveal>
            <Eyebrow>Функции</Eyebrow>
            <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-ti-ink sm:text-4xl">
              Софтуер за фактури и протоколи за туроператори
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ti-soft">
              Единственият инструмент, който комбинира AI извличане от PDF
              фактури с автоматично генериране на протоколи по ЗДДС маржов метод.
            </p>
          </ScrollReveal>
        </div>

        <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {features.map((f, i) => (
            <ScrollReveal key={f.title} delay={(i % 2) * 0.08} className={i === features.length - 1 ? "sm:col-span-2" : ""}>
              <div className="border-t-2 border-ti-ink/80 pt-4">
                <dt className="font-display text-xl font-semibold text-ti-ink">{f.title}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-ti-soft">{f.desc}</dd>
              </div>
            </ScrollReveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ───────────── как работи ───────────── */

function HowItWorksSection() {
  const steps = [
    {
      title: "Качете PDF фактура",
      desc: "Drag & drop или изберете файл. Поддържаме всякакви PDF фактури от български и чуждестранни доставчици.",
    },
    {
      title: "AI извлича данните",
      desc: "Нашият софтуер автоматично разпознава номера на документа, датата и стойността от фактурата.",
    },
    {
      title: "Изберете протокол и тип",
      desc: "Посочете в кой протокол да влезе фактурата и дали е приходна (Раздел А), разходна (Раздел Б) или комисионна.",
    },
    {
      title: "Изтеглете протокола",
      desc: "Раздел В с маржа и ДДС се калкулира автоматично. Експортирайте в Excel или PDF.",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className={wrap}>
        <ScrollReveal>
          <div className="max-w-2xl">
            <Eyebrow>Как работи</Eyebrow>
            <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-ti-ink sm:text-4xl lg:text-[2.75rem]">
              От PDF фактура до протокол за марж за 30 секунди
            </h2>
            <p className="mt-5 text-lg text-ti-soft">Четири прости стъпки заменят часове ръчна работа.</p>
          </div>
        </ScrollReveal>

        <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <ScrollReveal key={s.title} delay={i * 0.08}>
              <li className="relative">
                <span
                  aria-hidden
                  className="font-display text-[5rem] font-semibold leading-none text-ti-clay-soft"
                >
                  {i + 1}
                </span>
                <div className="-mt-6 border-t border-ti-ink/80 pt-4">
                  <h3 className="font-display text-xl font-semibold text-ti-ink">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ti-soft">{s.desc}</p>
                </div>
              </li>
            </ScrollReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── видео ───────────── */

function VideoSection() {
  return (
    <section id="demo" className="bg-ti-teal-deep py-20 text-ti-paper sm:py-28">
      <div className={wrap}>
        <ScrollReveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.015em] sm:text-4xl">
              Вижте как работи на практика
            </h2>
            <p className="mt-4 text-lg text-ti-paper/80">
              4-минутно демо, което показва целия процес, от качване на фактура до готов протокол.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <div className="mx-auto mt-12 max-w-4xl">
            <div className="relative aspect-video overflow-hidden rounded-xl border-[6px] border-ti-paper bg-ti-ink shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)]">
              <iframe
                src="https://www.youtube.com/embed/SVuwiuhDivg?rel=0&modestbranding=1"
                title="TravelInvoices: демо"
                allowFullScreen
                loading="lazy"
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <p className="mt-6 text-center">
              <a
                href="https://app.supademo.com/demo/cmnppo0cf8er9aburzg3x5vo2"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[15px] text-ti-paper/85 underline decoration-ti-paper/40 underline-offset-[6px] transition-colors hover:text-ti-paper hover:decoration-ti-paper"
              >
                Или разгледайте интерактивното демо стъпка по стъпка →
              </a>
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ───────────── преди / след ───────────── */

function BeforeAfterSection() {
  const rows = [
    ["Ръчно въвеждане от всяка фактура", "AI извлича данните автоматично"],
    ["Изчисления с калкулатор в Excel", "ДДС и марж, изчислени мигновено"],
    ["15–30 часа месечно за протоколи", "Под 1 час месечно за всичко"],
    ["Грешки при маржовия метод", "99% точност без човешки грешки"],
    ["Стрес при данъчни проверки", "Винаги готови за НАП проверка"],
    ["Фактури по имейли: търсите ги с часове", "Фактурите от имейли са синхронизирани автоматично"],
  ];

  return (
    <section className="py-20 sm:py-28">
      <div className={wrap}>
        <ScrollReveal>
          <h2 className="mx-auto max-w-2xl text-center text-3xl font-semibold tracking-[-0.015em] text-ti-ink sm:text-4xl">
            Преди и след TravelInvoices
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-xl border border-ti-line bg-card">
            <div className="grid grid-cols-2 border-b border-ti-line text-sm font-semibold">
              <p className="bg-ti-paper-2 px-4 py-3.5 text-ti-soft sm:px-6">Без TravelInvoices</p>
              <p className="bg-ti-teal px-4 py-3.5 text-ti-paper sm:px-6">С TravelInvoices</p>
            </div>
            {rows.map(([before, after], i) => (
              <div key={i} className="grid grid-cols-2 border-b border-ti-line last:border-b-0">
                <p className="flex gap-2.5 px-4 py-4 text-[15px] text-ti-soft sm:px-6">
                  <X className="mt-1 h-4 w-4 shrink-0 text-ti-clay" aria-hidden />
                  {before}
                </p>
                <p className="flex gap-2.5 border-l border-ti-line px-4 py-4 text-[15px] font-medium text-ti-ink sm:px-6">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-ti-sage" aria-hidden />
                  {after}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>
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
            <Eyebrow>Цени</Eyebrow>
            <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-ti-ink sm:text-4xl lg:text-[2.75rem]">
              Спести 10+ часа всеки месец
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ti-soft">
              За по-малко от чаша кафе на ден: нулева ръчна работа по ДДС протоколите. 14 дни
              безплатно, без плащане. И ако след 30 дни не те впечатли, връщаме парите без въпроси.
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

/* ───────────── въпроси ───────────── */

const faqs = [
  {
    q: "Какво включва безплатният тестов период?",
    a: "Получавате пълен достъп до всички функции за 14 дни. Въвеждате картата си при регистрация, но не ви таксуваме през първите 14 дни. Ако решите да не продължавате, откажете се с 1 клик от настройките на акаунта. Ако не направите нищо, абонаментът продължава автоматично.",
  },
  {
    q: "Как се извличат данните от фактурите?",
    a: "Качвате PDF файл и нашият специализиран софтуер автоматично разпознава номера на документа, датата на издаване и общата стойност. Можете да прегледате и коригирате данните преди записване.",
  },
  {
    q: "Поддържате ли маржовия метод по ЗДДС?",
    a: "Да! TravelInvoices е създаден специално за туристически агенции и счетоводителите, които ги обслужват, работещи по маржовия метод (чл. 136–141 ЗДДС). Автоматично генерирани протоколи с Раздел А (получени суми), Раздел Б (платени суми) и Раздел В (ДДС калкулации).",
  },
  {
    q: "Подходящо ли е за счетоводители, обслужващи туристически агенции?",
    a: "Абсолютно, TravelInvoices е създаден както за агенциите, така и за техните счетоводители. Ако обслужвате няколко агенции, Бизнес планът ви дава неограничени фактури и протоколи. Агенцията качва PDF-ите, вие получавате готов протокол в Excel, без преписване и без грешки.",
  },
  {
    q: "Сигурни ли са данните ми?",
    a: "Абсолютно. Данните се съхраняват криптирано в ЕС дата центрове (Supabase/PostgreSQL). Всеки потребител има достъп само до собствените си данни чрез Row Level Security. Спазваме GDPR.",
  },
  {
    q: "Мога ли да се откажа по всяко време?",
    a: "Да. Няма дългосрочни договори. От настройките на акаунта натискате \"Управлявай абонамент\" и се отказвате с 1 клик. Данните ви остават достъпни до края на платения период.",
  },
  {
    q: "В какви формати мога да експортирам?",
    a: "Поддържаме експорт в Excel (.xlsx) и PDF. Форматът следва стандартната бланка за протокол по ЗДДС маржов метод.",
  },
  {
    q: "Работи ли с фактури на чужди езици?",
    a: "Да, системата ни поддържа множество езици. Можете да качвате фактури от международни доставчици: хотели, транспортни компании и т.н.",
  },
  {
    q: "Какви видове протоколи поддържате?",
    a: "Поддържаме три вида протоколи: 'в ЕС' (ДДС 20%), 'извън ЕС' (ДДС 0%) и 'Смесен' (за услуги едновременно в и извън ЕС, с ДДС ставка за всяка фактура поотделно). Всички са съобразени с маржовия метод по чл. 136–141 ЗДДС.",
  },
];

function FAQSection() {
  return (
    <section id="faq" className="py-20 sm:py-28">
      <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
        <ScrollReveal>
          <div className="mb-12 text-center">
            <Eyebrow>Въпроси</Eyebrow>
            <h2 className="text-3xl font-semibold tracking-[-0.015em] text-ti-ink sm:text-4xl">
              Често задавани въпроси
            </h2>
          </div>
        </ScrollReveal>

        <div className="divide-y divide-ti-line border-y border-ti-line">
          {faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-display text-lg font-medium text-ti-ink transition-colors hover:text-ti-teal [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-ti-clay transition-transform duration-300 group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="pb-6 pr-10 text-base leading-relaxed text-ti-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── финален призив ───────────── */

function CTASection() {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-28">
      <ScrollReveal>
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-ti-teal-deep px-6 py-16 text-center text-ti-paper sm:px-16 sm:py-24">
          <div
            aria-hidden
            className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-ti-clay/30 blur-3xl"
          />
          <div className="relative">
            <h2 className="mx-auto max-w-3xl text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
              Готови ли сте да спестявате време и нерви?
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-ti-paper/80">
              Присъединете се към агенциите и счетоводителите, които вече управляват фактурите си
              автоматично. Тествайте 14 дни безплатно.
            </p>
            <Link
              href="/login"
              className="group mt-10 inline-flex items-center gap-2 rounded-xl bg-ti-paper px-8 py-4 text-lg font-semibold text-ti-teal-deep shadow-[0_2px_0_oklch(0.8_0.03_85)] transition-all hover:-translate-y-px hover:bg-white"
            >
              Започни 14-дневен безплатен тест
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <p className="mt-6 text-sm text-ti-paper/70">
              14 дни безплатно &middot; Откажете се по всяко време &middot; После от 20€/мес
            </p>
          </div>
        </div>
      </ScrollReveal>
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
        <StatsBar />
        <ProblemSection />
        <FeaturesSection />
        <HowItWorksSection />
        <VideoSection />
        <BeforeAfterSection />
        <PricingSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
      <ChatBot />
    </div>
  );
}
