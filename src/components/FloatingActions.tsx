import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, MessageSquare, X, Send, Phone, Mail, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useContactForm } from "@/hooks/use-contact-form";

const FloatingActions = () => {
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const { toast } = useToast();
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

    useEffect(() => {
        const handleScroll = () => {
            setShowScrollTop(window.scrollY > 400);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const ok = await submit();
        if (ok) {
            toast({
                title: "Заявка отправлена",
                description: "Мы перезвоним вам в ближайшее время.",
            });
        }
    };

    const closeForm = () => {
        setShowForm(false);
        setIsOpen(false);
        if (status === "success") {
            reset();
        }
    };

    const actions = [
        {
            id: 'call',
            icon: <Phone className="w-5 h-5" />,
            label: "Позвонить",
            href: "tel:+79282619928",
            color: "bg-primary text-white"
        },
        {
            id: 'email',
            icon: <Mail className="w-5 h-5" />,
            label: "Написать на email",
            href: "mailto:slichnost5@mail.ru",
            color: "bg-accent text-white"
        },
        {
            id: 'form',
            icon: <Send className="w-5 h-5" />,
            label: "Заявка",
            onClick: () => setShowForm(true),
            color: "bg-foreground text-background"
        },
    ];

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">

            {/* Refined Minimalist Form Popup */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                        className="mb-2"
                    >
                        <div className="w-[300px] bg-white dark:bg-card border border-border rounded-2xl p-6 shadow-2xl overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 blur-3xl rounded-full" />
                            <div className="relative space-y-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-bold text-base tracking-tight text-foreground">Обратная связь</h4>
                                    <button
                                        type="button"
                                        onClick={closeForm}
                                        aria-label="Закрыть форму"
                                        className="p-1 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {status === "success" ? (
                                    <div role="status" className="text-center py-4 space-y-3">
                                        <div className="w-12 h-12 mx-auto rounded-full bg-green-500/10 border border-green-500/25 flex items-center justify-center">
                                            <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                                        </div>
                                        <p className="text-sm font-bold text-foreground">Заявка отправлена!</p>
                                        <p className="text-xs text-muted-foreground">Мы перезвоним вам в ближайшее время.</p>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="w-full rounded-full"
                                            onClick={closeForm}
                                        >
                                            Закрыть
                                        </Button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="space-y-3">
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
                                                className={`h-10 rounded-lg bg-muted/50 border-transparent focus:border-primary transition-all text-sm font-medium ${fieldErrors.name ? "border-destructive/60" : ""}`}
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
                                                className={`h-10 rounded-lg bg-muted/50 border-transparent focus:border-primary transition-all text-sm font-medium ${fieldErrors.phone ? "border-destructive/60" : ""}`}
                                                required
                                            />
                                            {fieldErrors.phone && (
                                                <p role="alert" className="text-[10px] font-semibold text-destructive">
                                                    {fieldErrors.phone}
                                                </p>
                                            )}
                                        </div>

                                        {/* Honeypot: скрытое поле для ботов */}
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
                                            disabled={status === "submitting"}
                                            className="w-full h-10 rounded-full font-bold shadow-md shadow-primary/10 text-sm"
                                        >
                                            {status === "submitting" ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                                                    Отправляем...
                                                </>
                                            ) : (
                                                "Отправить"
                                            )}
                                        </Button>

                                        <p className="text-[10px] text-center text-muted-foreground leading-snug">
                                            Нажимая кнопку, вы соглашаетесь на{" "}
                                            <Link to="/privacy" onClick={() => setShowForm(false)} className="underline hover:text-primary">
                                                обработку персональных данных
                                            </Link>
                                        </p>
                                    </form>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Elegant Action Bubbles */}
            <AnimatePresence>
                {isOpen && !showForm && (
                    <motion.div className="flex flex-col gap-2 mb-2">
                        {actions.map((action, i) => (
                            <motion.div
                                key={action.id}
                                initial={{ opacity: 0, x: 20, scale: 0.8 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                exit={{ opacity: 0, x: 20, scale: 0.8 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                {action.href ? (
                                    <a
                                        href={action.href}
                                        className={`flex items-center justify-center w-11 h-11 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all outline-none ${action.color}`}
                                        title={action.label}
                                        aria-label={action.label}
                                    >
                                        {action.icon}
                                    </a>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={action.onClick}
                                        className={`flex items-center justify-center w-11 h-11 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all outline-none ${action.color}`}
                                        title={action.label}
                                        aria-label={action.label}
                                    >
                                        {action.icon}
                                    </button>
                                )}
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex flex-col gap-2 items-end">
                {/* Main FAB - Now ABOVE the scroll button */}
                <button
                    type="button"
                    onClick={() => {
                        if (showForm) closeForm();
                        else setIsOpen(!isOpen);
                    }}
                    aria-label={isOpen || showForm ? "Закрыть меню быстрой связи" : "Открыть меню быстрой связи"}
                    aria-expanded={isOpen || showForm}
                    className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-90 hover:scale-105 border-4 border-background ${isOpen || showForm ? "bg-muted text-foreground" : "bg-primary text-white"
                        }`}
                >
                    {isOpen || showForm ? <X className="w-5 h-5 md:w-6 md:h-6" /> : <MessageSquare className="w-5 h-5 md:w-6 md:h-6" />}
                </button>

                {/* Scroll Top Button - Now BELOW the main FAB */}
                <AnimatePresence>
                    {showScrollTop && (
                        <motion.button
                            type="button"
                            initial={{ opacity: 0, y: 10, scale: 0.8 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.8 }}
                            onClick={scrollToTop}
                            className="w-10 h-10 bg-white dark:bg-card border border-border rounded-full flex items-center justify-center shadow-md hover:bg-muted text-foreground transition-all"
                            title="Вверх"
                            aria-label="Прокрутить наверх"
                        >
                            <ArrowUp className="w-4 h-4" />
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default FloatingActions;
