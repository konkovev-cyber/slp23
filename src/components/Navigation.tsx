import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown, Eye, Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";
import { useNewYear } from "@/hooks/use-new-year";
import { NewYearGarland, SantaHatBadge } from "./NewYearDecor";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isSchoolMenuOpen, setIsSchoolMenuOpen] = useState(false);
  const [isSvedeniyaMenuOpen, setIsSvedeniyaMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";
  const { isNewYearEnabled, isSeasonalAvailable, toggleNewYear } = useNewYear();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { data: visibility = {} } = useQuery({
    queryKey: ["sections-visibility"],
    queryFn: async () => {
      const { data } = await supabase.from("site_content").select("id, is_visible");
      return (data || []).reduce((acc, item) => ({
        ...acc,
        [item.id]: item.is_visible
      }), {} as Record<string, boolean>);
    }
  });

  const schoolItems = useMemo(() => {
    const items = [
      { id: "about", label: "О школе", href: "/about" },
      { id: "programs", label: "Программы", href: "/programs" },
      { id: "clubs", label: "Кружки", href: "/clubs" },
      { id: "teachers", label: "Преподавательский состав", href: "/svedeniya#teachers" },
      { id: "honor", label: "Доска почета", href: "/#honor-board" },
      { id: "gallery", label: "Галерея", href: "/gallery" },
      { id: "news", label: "Новости", href: "/news" },
    ];
    // Фильтруем пункты: если ID есть в базе, проверяем is_visible. 
    // Если записи в базе еще нет, считаем видимым по умолчанию.
    return items.filter(item => visibility[item.id] !== false);
  }, [visibility]);

  const svedeniyaItems = [
    { label: "Сведения об ОО (Главная)", href: "/svedeniya" },
    { label: "Основные сведения", href: "/svedeniya#basic" },
    { label: "Структура и органы", href: "/svedeniya#structure" },
    { label: "Документы", href: "/svedeniya#documents" },
    { label: "Образование", href: "/svedeniya#education" },
    { label: "Руководство", href: "/svedeniya#management" },
    { label: "Педагогический состав", href: "/svedeniya#teachers" },
    { label: "МТО и доступная среда", href: "/svedeniya#facilities" },
    { label: "Платные услуги", href: "/svedeniya#paid-services" },
  ];

  const navLinkClass = "text-[11px] font-bold uppercase tracking-widest text-foreground/80 hover:text-primary px-4 h-10 flex items-center transition-all hover:bg-transparent focus:bg-transparent data-[state=open]:text-primary cursor-pointer outline-none";

  const enableVisionMode = () => {
    window.dispatchEvent(new CustomEvent("toggle-vision", { detail: true }));
    setIsOpen(false);
  };

  return (
    <nav
      role="navigation"
      aria-label="Главная навигация"
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled ? "glass-nav py-2 shadow-sm" : "bg-transparent py-4"
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">

          <Link to="/" className="flex items-center space-x-3 group outline-none">
            <div className="relative w-10 h-10 transform group-hover:scale-105 transition-transform">
              <img
                src="/logo.png"
                alt="Личность ПЛЮС"
                className="w-full h-full object-contain dark:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
              />
              {isNewYearEnabled && <SantaHatBadge />}
            </div>
            <div className="hidden sm:block">
              <div className="font-bold text-base text-foreground tracking-tight leading-none uppercase">Личность ПЛЮС</div>
              <div className="text-[9px] uppercase font-bold tracking-tight text-muted-foreground mt-0.5">частная школа</div>
            </div>
          </Link>

          <div className="hidden lg:flex items-center px-1 py-0.5 bg-white/50 dark:bg-white/5 backdrop-blur-md border border-border/50 rounded-full shadow-sm">
            <div className="flex items-center gap-0.5">
              <Link to="/" className={navLinkClass}>
                Главная
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger className={cn(navLinkClass, "gap-1")}>
                  Школа <ChevronDown className="w-3 h-3 mt-0.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[200px] p-1.5 bg-card/95 backdrop-blur-md border border-border rounded-xl shadow-xl mt-2 animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-200">
                  {schoolItems.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link
                        to={item.href}
                        className="w-full cursor-pointer flex items-center rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors focus:bg-primary/10 focus:text-primary outline-none"
                      >
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link to="/gallery" className={navLinkClass}>
                Галерея
              </Link>

              <Link to="/news" className={navLinkClass}>
                Новости
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger className={cn(navLinkClass, "gap-1")}>
                  Сведения об ОО <ChevronDown className="w-3 h-3 mt-0.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[240px] p-1.5 bg-card/95 backdrop-blur-md border border-border rounded-xl shadow-xl mt-2 animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-200">
                  {svedeniyaItems.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link
                        to={item.href}
                        className="w-full cursor-pointer flex items-center rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors focus:bg-primary/10 focus:text-primary outline-none"
                      >
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link to="/contact" className={navLinkClass}>
                Контакты
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isSeasonalAvailable && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleNewYear}
                className={cn(
                  "rounded-full w-10 h-10 transition-colors",
                  isNewYearEnabled
                    ? "text-sky-500 bg-sky-500/10 hover:bg-sky-500/20"
                    : "text-foreground/60 hover:bg-white/10"
                )}
                aria-label={isNewYearEnabled ? "Выключить новогоднее оформление" : "Включить новогоднее оформление"}
                title={isNewYearEnabled ? "Выключить новогоднее оформление" : "Включить новогоднее оформление"}
              >
                <Snowflake className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={enableVisionMode}
              className="rounded-full w-10 h-10 hover:bg-white/10 hidden md:flex"
              title="Версия для слабовидящих"
              aria-label="Версия для слабовидящих"
            >
              <Eye className="w-5 h-5 text-foreground/70" />
            </Button>
            <ThemeToggle />
            <Button asChild className="rounded-full font-bold h-9 px-5 text-sm shadow-sm transition-all hidden sm:flex bg-primary hover:bg-primary/90 text-white">
              {isHome ? (
                <a href="#contacts">Записаться</a>
              ) : (
                <Link to="/#contacts">Записаться</Link>
              )}
            </Button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden w-11 h-11 flex items-center justify-center text-foreground bg-muted rounded-full active:scale-95 transition-transform"
              aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {isNewYearEnabled && <NewYearGarland />}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="lg:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-3xl overflow-y-auto"
          >
            <div className="flex flex-col space-y-6 max-w-sm mx-auto p-6 pt-24 pb-8">
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className="text-2xl font-bold py-2 active:text-primary transition-colors"
              >
                Главная
              </Link>
              <Link
                to="/gallery"
                onClick={() => setIsOpen(false)}
                className="text-2xl font-bold py-2 active:text-primary transition-colors"
              >
                Галерея
              </Link>
              <Link
                to="/news"
                onClick={() => setIsOpen(false)}
                className="text-2xl font-bold py-2 active:text-primary transition-colors"
              >
                Новости
              </Link>

              <button
                type="button"
                onClick={enableVisionMode}
                className="text-2xl font-bold py-2 active:text-primary transition-colors text-left flex items-center gap-3"
              >
                <Eye className="w-6 h-6" /> Версия для слабовидящих
              </button>

              <div className="space-y-3">
                <button
                  onClick={() => setIsSchoolMenuOpen(!isSchoolMenuOpen)}
                  className="flex items-center justify-between w-full text-lg font-semibold text-muted-foreground py-2 active:text-primary transition-colors min-h-[44px]"
                  aria-expanded={isSchoolMenuOpen}
                  aria-label="Меню раздела Школа"
                >
                  <span>Школа</span>
                  <ChevronDown className={cn("w-5 h-5 transition-all", isSchoolMenuOpen && "rotate-180")} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {isSchoolMenuOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="flex flex-col gap-3 pl-4 overflow-hidden"
                    >
                      {schoolItems.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setIsOpen(false)}
                          className="text-base font-medium py-2 active:text-primary transition-colors min-h-[44px] flex items-center"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setIsSvedeniyaMenuOpen(!isSvedeniyaMenuOpen)}
                  className="flex items-center justify-between w-full text-lg font-semibold text-muted-foreground py-2 active:text-primary transition-colors min-h-[44px]"
                  aria-expanded={isSvedeniyaMenuOpen}
                  aria-label="Меню раздела Сведения"
                >
                  <span>Сведения об организации</span>
                  <ChevronDown className={cn("w-5 h-5 transition-all", isSvedeniyaMenuOpen && "rotate-180")} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {isSvedeniyaMenuOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="flex flex-col gap-3 pl-4 overflow-hidden"
                    >
                      {svedeniyaItems.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setIsOpen(false)}
                          className="text-base font-medium py-2 active:text-primary transition-colors min-h-[44px] flex items-center"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="pt-6 border-t border-border">
                <Button asChild size="lg" className="w-full rounded-full h-14 text-base font-bold shadow-lg active:scale-95 transition-transform bg-primary hover:bg-primary/90 text-white">
                  {isHome ? (
                    <a href="#contacts" onClick={() => setIsOpen(false)}>Подать заявку</a>
                  ) : (
                    <Link to="/#contacts" onClick={() => setIsOpen(false)}>Подать заявку</Link>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navigation;