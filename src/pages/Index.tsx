import { Suspense, lazy, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import { useAllContent } from "@/hooks/use-content";
import { Helmet } from "react-helmet-async";

// Lazy-loaded sections
const Features = lazy(() => import("@/components/Features"));
const About = lazy(() => import("@/components/About"));
const Programs = lazy(() => import("@/components/Programs"));
const Clubs = lazy(() => import("@/components/Clubs"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const News = lazy(() => import("@/components/News"));
const TeachingStaff = lazy(() => import("@/components/TeachingStaff"));
const HonorBoard = lazy(() => import("@/components/HonorBoard"));
const GalleryPreview = lazy(() => import("@/components/GalleryPreview"));
const Contact = lazy(() => import("@/components/Contact"));
const Footer = lazy(() => import("@/components/Footer"));
const FloatingActions = lazy(() => import("@/components/FloatingActions"));

const SectionSkeleton = () => (
  <div className="py-20 animate-pulse bg-muted/20">
    <div className="container mx-auto px-4 h-64 bg-muted/30 rounded-3xl" />
  </div>
);

const Index = () => {
  const location = useLocation();
  const { data: sections, isLoading } = useAllContent();

  useEffect(() => {
    const hash = location.hash.replace("#", "");
    if (!hash) return;
    
    const scrollToElement = () => {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return true;
      }
      return false;
    };

    if (scrollToElement()) return;

    const interval = setInterval(() => {
      if (scrollToElement()) {
        clearInterval(interval);
      }
    }, 100);

    const timeout = setTimeout(() => {
      clearInterval(interval);
    }, 2000); // Stop polling after 2s

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [location.hash, isLoading]);

  const isSectionVisible = (id: string) => sections?.[id]?.is_visible !== false;

  const showFeatures = isSectionVisible("features");
  const showAbout = isSectionVisible("about");
  const showPrograms = isSectionVisible("programs");
  const showClubs = isSectionVisible("clubs");
  const showTestimonials = isSectionVisible("testimonials");
  const showNews = isSectionVisible("news");
  const showTeachers = isSectionVisible("teachers");
  const showHonor = isSectionVisible("honor");
  const showGallery = isSectionVisible("gallery");
  const showContact = isSectionVisible("contact");
  const showFooter = isSectionVisible("footer");
  const showHero = isSectionVisible("hero");

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <Helmet>
        <title>Личность ПЛЮС — Частная школа в Горячем Ключе</title>
        <meta name="description" content="Частная школа «Личность ПЛЮС» в Горячем Ключе. Индивидуальный подход, малые классы, углубленное обучение и творческое развитие детей." />
        <link rel="canonical" href="https://slp23.ru/" />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@type": "School",
              "name": "Личность ПЛЮС",
              "alternateName": "Частная школа Личность ПЛЮС в Горячем Ключе",
              "url": "https://slp23.ru/",
              "logo": "https://slp23.ru/logo.png",
              "image": "https://slp23.ru/logo.png",
              "description": "Частная школа «Личность ПЛЮС» в Горячем Ключе. Индивидуальный подход, малые классы, углубленное обучение и творческое развитие детей.",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "переулок Школьный, 27",
                "addressLocality": "Горячий Ключ",
                "addressRegion": "Краснодарский край",
                "postalCode": "353290",
                "addressCountry": "RU"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": "44.629392",
                "longitude": "39.124239"
              },
              "telephone": "+7-928-261-99-28",
              "email": "slichnost5@mail.ru",
              "openingHoursSpecification": [
                {
                  "@type": "OpeningHoursSpecification",
                  "dayOfWeek": [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday"
                  ],
                  "opens": "08:00",
                  "closes": "17:00"
                }
              ]
            }
          `}
        </script>
      </Helmet>
      <Navigation />
      <main id="main-content">
        {isLoading ? <SectionSkeleton /> : showHero ? <Hero /> : null}
        <Suspense fallback={<SectionSkeleton />}>
          {isLoading ? <SectionSkeleton /> : showFeatures ? <Features /> : null}
          {isLoading ? <SectionSkeleton /> : showAbout ? <About /> : null}
          {isLoading ? (
            <SectionSkeleton />
          ) : showPrograms ? (
            <Suspense fallback={<SectionSkeleton />}>
              <Programs />
            </Suspense>
          ) : null}
          {isLoading ? <SectionSkeleton /> : showClubs ? <Suspense fallback={<SectionSkeleton />}><Clubs /></Suspense> : null}
          {isLoading ? <SectionSkeleton /> : showTestimonials ? <Suspense fallback={<SectionSkeleton />}><Testimonials /></Suspense> : null}
          {isLoading ? <SectionSkeleton /> : showNews ? <Suspense fallback={<SectionSkeleton />}><News /></Suspense> : null}
          {isLoading ? (
            <SectionSkeleton />
          ) : showTeachers ? (
            <Suspense fallback={<SectionSkeleton />}>
              <TeachingStaff />
            </Suspense>
          ) : null}
          {isLoading ? <SectionSkeleton /> : showHonor ? <Suspense fallback={<SectionSkeleton />}><HonorBoard /></Suspense> : null}
          {isLoading ? <SectionSkeleton /> : showGallery ? <Suspense fallback={<SectionSkeleton />}><GalleryPreview /></Suspense> : null}
          {isLoading ? <SectionSkeleton /> : showContact ? <Suspense fallback={<SectionSkeleton />}><Contact /></Suspense> : null}
          {isLoading ? <SectionSkeleton /> : showFooter ? (
            <Suspense fallback={<SectionSkeleton />}><Footer /></Suspense>
          ) : null}
          <FloatingActions />
        </Suspense>
      </main>
    </div>
  );
};

export default Index;
