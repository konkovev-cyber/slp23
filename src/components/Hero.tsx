import { useState, useEffect } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, GraduationCap, CheckCircle2, Sparkles, BookOpen, Clock, Users2, ChevronDown, Snowflake } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import MaxLogo from "@/components/MaxLogo";
import { useNewYear } from "@/hooks/use-new-year";

const MAX_URL = "https://max.ru/u/f9LHodD0cOKT6ie5z3UjEOeVzc19VegOtnM4T0jP9RThVVqC30DyPA-1NEE";

const ROTATING_WORDS = [
  "Частная школа будущего",
  "Пространство для лидеров",
  "Английский каждый день",
  "Индивидуальный подход",
];
import { useContent } from "@/hooks/use-content";

type HeroContent = {
  badge_text?: string;
  phone?: string;
  lead?: string;
};

import img1 from "@/assets/hero-main.jpg";
import img2 from "@/assets/hero-children.jpg";
import img3 from "@/assets/activities.jpg";

const SLIDER_IMAGES = [img1, img2, img3];

const SPRING_CFG = { stiffness: 55, damping: 18, mass: 0.6 };

const FEATURES = [
  { icon: Users2, title: "Малые группы", desc: "До 12 человек в классе" },
  { icon: BookOpen, title: "Английский каждый день", desc: "Языковая практика без каникул" },
  { icon: Clock, title: "Школа полного дня", desc: "9:00 – 18:00, пн–пт" },
  { icon: Sparkles, title: "Индивидуальный подход", desc: "Программа под каждого ребёнка" },
  { icon: GraduationCap, title: "Опытные педагоги", desc: "Эксперты своего дела" },
];

const Hero = () => {
  const { data } = useContent<HeroContent>("hero");
  const { isNewYearEnabled } = useNewYear();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 120]); // Parallax effect

  // Ротация слов в подзаголовке (пропускается при prefers-reduced-motion)
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setWordIndex((i) => (i + 1) % ROTATING_WORDS.length), 3800);
    return () => clearInterval(timer);
  }, []);

  // Mouse-follow FX: только для мыши на десктопе и при отсутствии
  // prefers-reduced-motion (иначе значения остаются на нуле)
  const enableMouseFx =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, SPRING_CFG);
  const sy = useSpring(my, SPRING_CFG);

  // Фон-фото: мягкий сдвиг за курсором (обратный — фон уходит от мыши)
  const bgX = useTransform(sx, [-0.5, 0.5], [10, -10]);
  const bgY = useTransform(sy, [-0.5, 0.5], [6, -8]);

  // Карточка: мягкий 3D-наклон в сторону курсора + лёгкое смещение
  const cardRotateX = useTransform(sy, [-0.5, 0.5], [3.5, -3.5]);
  const cardRotateY = useTransform(sx, [-0.5, 0.5], [-4.5, 4.5]);
  const cardX = useTransform(sx, [-0.5, 0.5], [-7, 7]);
  const cardY = useTransform(sy, [-0.5, 0.5], [-6, 6]);

  // Блик на карточке следует за курсором
  const glareX = useTransform(sx, [-0.5, 0.5], [-140, 180]);
  const glareY = useTransform(sy, [-0.5, 0.5], [-120, 160]);

  // Значки-плашки: глубина как у фона (двигаются сильнее карточки)
  const badgeDepthX = useTransform(sx, [-0.5, 0.5], [16, -16]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!enableMouseFx) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const content = data?.content;
  const isVisible = data?.is_visible ?? true;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % SLIDER_IMAGES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  if (!isVisible) return null;

  const badgeText = content?.badge_text ?? "Прием на 2026/27 год открыт";
  const lead = content?.lead ?? "Российское образование с фокусом на результат и гармоничное развитие личности ребенка в Горячем Ключе.";

  return (
    <section id="home" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} className="relative min-h-[92vh] flex items-center pt-28 pb-20 overflow-hidden bg-[#fafafa] dark:bg-black transition-colors duration-300">
      {/* Background grid overlay */}
      <div className="absolute inset-0 z-1 bg-[linear-gradient(to_right,#80808007_1px,transparent_1px),linear-gradient(to_bottom,#80808007_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Seamless cross-fade background slider with PARALLAX */}
      <motion.div style={{ y: y1 }} className="absolute inset-0 z-0 overflow-hidden h-[120%] -top-[10%] select-none">
        {/* Mouse-follow parallax: фото мягко уходит за курсором */}
        <motion.div style={{ x: bgX, y: bgY }} className="absolute inset-0">
            {SLIDER_IMAGES.map((img, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0 }}
              animate={{
                opacity: currentImageIndex === idx ? 1 : 0,
                scale: currentImageIndex === idx ? 1.05 : 1.15
              }}
              transition={{ duration: 3, ease: "easeInOut" }}
              className="absolute inset-0"
            >
              <img
                src={img}
                className="w-full h-full object-cover pointer-events-none filter brightness-[0.95] contrast-[1.02] opacity-[0.55] dark:opacity-30 transition-opacity duration-500"
                alt=""
                role="presentation"
                width="1920"
                height="1080"
                decoding="async"
                loading={idx === 0 ? "eager" : "lazy"}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Improved Sleek Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#fafafa] via-[#fafafa]/80 to-transparent dark:from-black dark:via-black/70 dark:to-transparent lg:w-3/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#fafafa] via-transparent to-transparent dark:from-black" />
      </motion.div>

      {/* Interactive Background Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-primary/10 blur-[80px] pointer-events-none animate-pulse z-0" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-blue-500/10 blur-[100px] pointer-events-none z-0" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-8">

          {/* Left Content Side */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex-1 text-center lg:text-left space-y-8 max-w-3xl"
          >
            {/* Super Premium Badge */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-2.5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-primary/20 dark:border-white/10 px-4 py-2 rounded-full shadow-md shadow-black/5"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <span className="text-xs font-semibold tracking-wider text-primary dark:text-blue-400">
                  {badgeText}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              </motion.div>

              {isNewYearEnabled && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="new-year-decor inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/15 via-sky-500/15 to-emerald-500/15 backdrop-blur-xl border border-amber-400/35 dark:border-sky-400/30 px-4 py-2 rounded-full shadow-md shadow-amber-500/5"
                >
                  <Snowflake className="w-3.5 h-3.5 text-sky-500 dark:text-sky-300 animate-pulse" />
                  <span className="text-xs font-semibold tracking-wider text-foreground">
                    С наступающим 2027 годом!
                  </span>
                </motion.div>
              )}
            </div>

            {/* Typography Header */}
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] text-foreground">
                Личность <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-500 filter drop-shadow-sm">ПЛЮС</span>
              </h1>
              <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-foreground/90 max-w-lg mx-auto lg:mx-0">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={wordIndex}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="inline-block"
                  >
                    {ROTATING_WORDS[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </h2>
            </div>

            {/* Description Text */}
            <p className="text-base md:text-lg text-muted-foreground font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {lead}
            </p>

            {/* CTA Buttons Block */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link to="/contact" className="w-full sm:w-auto">
                <Button variant="gradient" size="pillLg" className="w-full sm:w-auto h-14 px-8 text-base font-bold">
                  Записаться на экскурсию <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Button asChild variant="gradient" size="pill" className="h-14 px-7 text-base font-bold">
                <a href={MAX_URL} target="_blank" rel="noopener noreferrer">
                  <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                    <MaxLogo className="w-[22px] h-[22px]" />
                  </span>
                  Написать в MAX
                </a>
              </Button>
            </div>

            {/* Core Benefits removed: переехали в карточки-фишки внизу hero */}
          </motion.div>

          {/* Right Floating Elements Side */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="w-full max-w-[420px] relative mt-8 lg:mt-0 select-none z-10"
            style={{ perspective: 1200 }}
          >
            {/* Interactive Glowing Backplates */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-[60px] dark:bg-blue-500/5 animate-pulse" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-primary/10 rounded-full blur-[60px] dark:bg-primary/5" />

            {/* Тень-подиум под карточкой: «заземляет» объём и дышит с покачиванием */}
            <motion.div
              animate={enableMouseFx ? { opacity: [0.16, 0.07, 0.16], scaleX: [1, 0.9, 1] } : undefined}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              style={{ x: "-50%" }}
              className="absolute -bottom-14 left-1/2 w-72 h-8 bg-black/45 blur-2xl rounded-full pointer-events-none dark:bg-black/70"
            />

            {/* Gentle floating: карточка «висит» и мягко покачивается */}
            <motion.div
              animate={enableMouseFx ? { y: [0, -8, 0] } : undefined}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            >
            {/* Main Premium Card: 3D-наклон в сторону курсора */}
            <motion.div
              style={{ rotateX: cardRotateX, rotateY: cardRotateY, x: cardX, y: cardY, transformPerspective: 1200 }}
              className="relative glass-card p-8 rounded-3xl overflow-hidden shadow-2xl bg-white/70 dark:bg-white/5 backdrop-blur-2xl border border-white/80 dark:border-white/10 ring-1 ring-black/5 group"
              >
              {/* Card glare: блик следует за курсором */}
              <motion.div
                aria-hidden="true"
                style={{ x: glareX, y: glareY }}
                className="pointer-events-none absolute -inset-24 z-0 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.3),transparent_60%)] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.12),transparent_60%)] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              />

              {/* Card top border glow line */}
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
              
              <div className="relative space-y-6 z-10">
                <div className="flex items-center gap-4 border-b border-border/55 dark:border-white/10 pb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-blue-500/10 dark:from-white/5 dark:to-white/5 rounded-2xl flex items-center justify-center border border-primary/20 dark:border-white/15">
                    <Calendar className="w-6 h-6 text-primary dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground leading-tight">Приглашаем <br />на экскурсию</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Посмотрите школу изнутри</p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {[
                    { icon: GraduationCap, label: "Набор на 2026/27 год", detail: "Свободные места в классах", to: "/contact" },
                    { icon: Sparkles, label: "Индивидуальный подход", detail: "Программа под каждого ребенка", to: "/programs" }
                  ].map((item, idx) => (
                    <Link key={idx} to={item.to} className="p-3.5 rounded-2xl bg-muted/30 dark:bg-white/5 border border-transparent hover:border-primary/15 dark:hover:border-white/10 hover:bg-white/80 dark:hover:bg-white/10 transition-all duration-300 cursor-pointer flex items-center justify-between group/line shadow-sm">
                      <div className="flex items-center gap-3.5">
                        <div className="w-9 h-9 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center shadow-sm border border-black/5 dark:border-transparent">
                          <item.icon className="w-5 h-5 text-primary dark:text-blue-400" />
                        </div>
                        <div>
                          <div className="font-bold text-[13px] text-foreground">{item.label}</div>
                          <div className="text-[10px] text-muted-foreground">{item.detail}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover/line:text-primary dark:group-hover/line:text-blue-400 transition-transform group-hover/line:translate-x-1" />
                    </Link>
                  ))}
                </div>

                <Link to="/contact" className="block mt-2">
                  <Button className="w-full h-12 rounded-2xl bg-foreground text-background hover:bg-primary dark:hover:bg-blue-500 hover:text-white font-bold text-sm transition-all duration-300 shadow-md hover:shadow-primary/25">
                    Оставить заявку на экскурсию
                  </Button>
                </Link>
              </div>
            </motion.div>
            </motion.div>

            {/* Floating Live Indicator stats */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              style={{ x: badgeDepthX }}
              className="absolute -top-7 -left-10 p-2.5 rounded-2xl bg-white/90 dark:bg-white/10 backdrop-blur-xl border border-white dark:border-white/10 shadow-xl shadow-black/10 flex flex-col items-center gap-1.5 z-20"
            >
              <div className="w-7 h-7 rounded-lg bg-green-500/15 dark:bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
              </div>
              <div className="text-center">
                <div className="text-[10px] text-muted-foreground leading-none">Лицензия МО</div>
                <div className="text-[11px] font-extrabold text-foreground mt-0.5">Госаккредитация</div>
              </div>
            </motion.div>

            {/* Floating Live Students stats */}
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              style={{ x: badgeDepthX }}
              className="absolute -bottom-8 -right-10 p-2.5 rounded-2xl bg-white/90 dark:bg-white/10 backdrop-blur-xl border border-white dark:border-white/10 shadow-xl shadow-black/10 flex flex-col items-center gap-1.5 z-20"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 dark:bg-amber-500/20 flex items-center justify-center animate-pulse">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-center">
                <div className="text-[10px] text-muted-foreground leading-none">Малые классы</div>
                <div className="text-[11px] font-extrabold text-foreground mt-0.5">до 12 учеников</div>
              </div>
            </motion.div>
          </motion.div>

        </div>

        {/* School features: карточки-фишки по низу hero */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-28 lg:mt-36">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 + i * 0.09, duration: 0.55, ease: "easeOut" }}
              className="glass-card card-lift p-5 rounded-2xl bg-white/70 dark:bg-card/50 backdrop-blur-xl border border-white/70 dark:border-white/10 relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-primary/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-blue-500/10 dark:from-white/5 dark:to-white/5 border border-primary/15 dark:border-white/10 flex items-center justify-center mb-3 group-hover:border-primary/30 transition-colors">
                <feature.icon className="w-5 h-5 text-primary dark:text-blue-400 group-hover:scale-110 transition-transform duration-300" />
              </div>
              <div className="font-bold text-[13px] text-foreground leading-tight tracking-tight group-hover:text-primary transition-colors duration-300">{feature.title}</div>
              <div className="text-[11px] text-muted-foreground mt-1 leading-snug">{feature.desc}</div>
            </motion.div>
          ))}
        </div>

        {/* Scroll-индикатор: ведёт к следующей секции */}
        <div className="flex justify-center mt-10">
          <a href="#about" aria-label="Прокрутить вниз" className="flex flex-col items-center">
            <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}>
              <ChevronDown className="w-5 h-5 text-muted-foreground/70" />
            </motion.div>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;