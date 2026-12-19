import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, Loader2, RotateCcw, Snowflake, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { clubs } from "@/lib/clubs";
import { useContactForm } from "@/hooks/use-contact-form";
import { useNewYear } from "@/hooks/use-new-year";

type AgeOption = {
  id: string;
  label: string;
  short: string;
  format: string;
};

type PriorityOption = {
  id: "base" | "tech" | "creative" | "sport";
  label: string;
  description: string;
  clubSlugs: string[];
};

const AGE_OPTIONS: AgeOption[] = [
  {
    id: "6-7",
    label: "6–7 лет (подготовка / 1 класс)",
    short: "6–7 лет",
    format: "Мягкая адаптация к школе, малая группа до 12 человек, развитие чтения, счёта и речи.",
  },
  {
    id: "8-10",
    label: "8–10 лет (начальная школа)",
    short: "8–10 лет",
    format: "Углублённая базовая программа, английский каждый день и проектная работа.",
  },
  {
    id: "11-14",
    label: "11–14 лет (средняя школа)",
    short: "11–14 лет",
    format: "Сильная предметная подготовка, олимпиадные треки и развитие soft skills.",
  },
  {
    id: "15-16",
    label: "15–16 лет (старшая школа)",
    short: "15–16 лет",
    format: "Индивидуальный учебный план, подготовка к экзаменам и профориентация.",
  },
];

const PRIORITY_OPTIONS: PriorityOption[] = [
  {
    id: "base",
    label: "Сильная база и английский",
    description: "Углублённые предметы и языковая практика каждый день",
    clubSlugs: ["travelers-club", "science-experiments"],
  },
  {
    id: "tech",
    label: "IT, логика и наука",
    description: "Программирование, эксперименты, цифровые проекты",
    clubSlugs: ["programming", "science-experiments", "photo-video"],
  },
  {
    id: "creative",
    label: "Творчество и сцена",
    description: "Живопись, музыка, театр и уверенность выступлений",
    clubSlugs: ["art-studio", "music-club", "theatre-studio"],
  },
  {
    id: "sport",
    label: "Спорт и гармоничное развитие",
    description: "Активность, командные игры и здоровые привычки",
    clubSlugs: ["sports-section", "travelers-club"],
  },
];

export default function ProgramFinder() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedAge, setSelectedAge] = useState<AgeOption | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<PriorityOption | null>(null);
  const { isNewYearEnabled } = useNewYear();

  const {
    formData,
    setField,
    handlePhoneInput,
    handleBlur,
    fieldErrors,
    formError,
    status,
    submit,
    reset,
    summaryRef,
  } = useContactForm();

  const recommendedClubs = useMemo(() => {
    if (!selectedPriority) return [];
    return selectedPriority.clubSlugs
      .map((slug) => clubs.find((c) => c.slug === slug))
      .filter((c): c is (typeof clubs)[number] => Boolean(c));
  }, [selectedPriority]);

  const handleSelectAge = (option: AgeOption) => {
    setSelectedAge(option);
    setField("age", option.short);
    setStep(2);
  };

  const handleSelectPriority = (option: PriorityOption) => {
    setSelectedPriority(option);
    const ageLabel = selectedAge?.label ?? "не указан";
    setField("message", `Подбор программы: ${ageLabel}, приоритет: ${option.label}`);
    setStep(3);
  };

  const handleRestart = () => {
    setSelectedAge(null);
    setSelectedPriority(null);
    setStep(1);
    reset();
  };

  return (
    <div className="glass-card rounded-2xl p-6 md:p-8 border-primary/15 bg-white/80 dark:bg-card/60 shadow-md relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-border/50">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wider">
              Подбор программы · Шаг {step} из 3
            </Badge>
            {isNewYearEnabled && (
              <Badge className="new-year-decor bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-[10px] font-semibold">
                <Snowflake className="w-3 h-3 mr-1" aria-hidden="true" />
                Зимняя запись на 2027 год — бесплатная диагностика и экскурсия!
              </Badge>
            )}
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">
            Подберите программу под вашего ребёнка
          </h3>
        </div>

        {step > 1 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRestart}
            className="self-start md:self-auto text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
            Пройти заново
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <p className="text-sm font-semibold text-foreground/90">
              1. Выберите возраст ребёнка:
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {AGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectAge(opt)}
                  className="text-left p-4 rounded-xl border border-border/70 bg-background/70 hover:border-primary hover:bg-primary/5 transition-all group"
                >
                  <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                    {opt.label}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                    {opt.format}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <p className="text-sm font-semibold text-foreground/90">
              2. Что для вас сейчас важнее всего?
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PRIORITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectPriority(opt)}
                  className="text-left p-4 rounded-xl border border-border/70 bg-background/70 hover:border-primary hover:bg-primary/5 transition-all group"
                >
                  <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                    {opt.label}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1.5">
                    {opt.description}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && selectedAge && selectedPriority && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid lg:grid-cols-5 gap-6 items-start"
          >
            <div className="lg:col-span-3 space-y-4">
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/15 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Рекомендованный формат ({selectedAge.short})
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed">
                  {selectedAge.format}
                </p>
                <p className="text-xs text-muted-foreground">
                  Акцент: <strong className="text-foreground">{selectedPriority.label}</strong> —{" "}
                  {selectedPriority.description.toLowerCase()}.
                </p>
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                  Подходящие кружки и секции
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {recommendedClubs.map((club) => (
                    <Link
                      key={club.slug}
                      to={`/clubs/${club.slug}`}
                      className="flex items-start gap-3 p-3.5 rounded-xl border border-border/60 bg-background/80 hover:border-primary/40 hover:bg-primary/5 transition-all group"
                    >
                      <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <club.icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-foreground group-hover:text-primary transition-colors flex items-center justify-between gap-1">
                          <span className="truncate">{club.title}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {club.age} · {club.schedule}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 p-5 rounded-xl border border-border/70 bg-background/80 space-y-3">
              {status === "success" ? (
                <div role="status" className="text-center py-4 space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-full bg-green-500/10 border border-green-500/25 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="text-base font-bold text-foreground">Заявка отправлена!</div>
                  <p className="text-xs text-muted-foreground">
                    Мы свяжемся с вами, подберём удобное время и проведём экскурсию по школе.
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={handleRestart} className="rounded-full">
                    Подобрать ещё
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit();
                  }}
                  className="space-y-3"
                >
                  <div className="text-sm font-bold text-foreground">
                    Записаться на консультацию и экскурсию
                  </div>

                  {formError && (
                    <div
                      ref={summaryRef}
                      tabIndex={-1}
                      role="alert"
                      className="rounded-lg bg-destructive/10 border border-destructive/25 px-3 py-2 text-[11px] font-semibold text-destructive focus:outline-none"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="space-y-1">
                    <Input
                      placeholder="Ваше имя"
                      value={formData.name}
                      onChange={(e) => setField("name", e.target.value)}
                      onBlur={() => handleBlur("name")}
                      aria-invalid={!!fieldErrors.name}
                      className="h-10 rounded-lg text-sm"
                      required
                    />
                    {fieldErrors.name && (
                      <p role="alert" className="text-[10px] font-semibold text-destructive">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Input
                      placeholder="+7 (___) ___-__-__"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={(e) => handlePhoneInput(e.target.value)}
                      onBlur={() => handleBlur("phone")}
                      aria-invalid={!!fieldErrors.phone}
                      className="h-10 rounded-lg text-sm"
                      required
                    />
                    {fieldErrors.phone && (
                      <p role="alert" className="text-[10px] font-semibold text-destructive">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <input
                    type="text"
                    name="company_website"
                    value={formData.company_website}
                    onChange={(e) => setField("company_website", e.target.value)}
                    className="absolute -left-[9999px] h-0 w-0 opacity-0 pointer-events-none"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  <Button
                    type="submit"
                    variant="gradient"
                    className="w-full h-10 rounded-full text-xs font-bold uppercase tracking-wider"
                    disabled={status === "submitting"}
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                        Отправляем...
                      </>
                    ) : (
                      "Записаться"
                    )}
                  </Button>

                  <p className="text-[10px] text-center text-muted-foreground leading-snug">
                    Нажимая кнопку, вы соглашаетесь на{" "}
                    <Link to="/privacy" className="underline hover:text-primary">
                      обработку персональных данных
                    </Link>
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
