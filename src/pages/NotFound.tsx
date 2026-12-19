import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Home, BookOpen, Phone } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Страница не найдена — Личность ПЛЮС</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <Navigation />

      <main className="flex-1 flex items-center justify-center pt-28 pb-20 px-4">
        <div className="glass-card max-w-lg w-full p-8 md:p-12 rounded-3xl text-center space-y-6">
          <div className="text-7xl md:text-8xl font-black text-gradient leading-none">
            404
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              Страница не найдена
            </h1>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              Возможно, ссылка устарела или была введена с опечаткой. Перейдите на главную страницу или выберите нужный раздел.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild variant="gradient" size="pill">
              <Link to="/">
                <Home className="w-4 h-4 mr-2" />
                На главную
              </Link>
            </Button>
            <Button asChild variant="outline" size="pill">
              <Link to="/programs">
                <BookOpen className="w-4 h-4 mr-2" />
                Программы
              </Link>
            </Button>
            <Button asChild variant="outline" size="pill">
              <Link to="/contact">
                <Phone className="w-4 h-4 mr-2" />
                Контакты
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NotFound;
