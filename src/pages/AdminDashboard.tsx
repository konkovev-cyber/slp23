import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Newspaper,
  Users,
  Images,
  Settings,
  ArrowRight,
  PlusCircle,
  Activity,
  UserPlus,
  BookOpen,
  Trophy,
  Inbox,
  Phone,
  Mail,
  Calendar,
  MessageSquare
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type RequestStatus = "new" | "in_progress" | "scheduled" | "archived";

type ContactRequestRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  child_age: string | null;
  message: string | null;
  status: string;
  created_at: string;
};

const REQUEST_STATUS_META: Record<RequestStatus, { label: string; badgeClass: string }> = {
  new: { label: "Новая", badgeClass: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30" },
  in_progress: { label: "В работе", badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30" },
  scheduled: { label: "Записан на экскурсию", badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" },
  archived: { label: "Архив", badgeClass: "bg-muted text-muted-foreground border-border" },
};

const CARD_COLOR_CLASSES: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-600",
  green: "bg-emerald-500/10 text-emerald-600",
  yellow: "bg-amber-500/10 text-amber-600",
  purple: "bg-purple-500/10 text-purple-600",
  orange: "bg-orange-500/10 text-orange-600",
  indigo: "bg-indigo-500/10 text-indigo-600",
};

export default function AdminDashboard() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [requestFilter, setRequestFilter] = useState<"active" | "all" | "archived">("active");
  // Fetch some stats for the dashboard
    const { data: stats } = useQuery({
    queryKey: ["admin_stats"],
    queryFn: async () => {
      const { count: postsCount } = await supabase.from("posts" as never).select("*", { count: 'exact', head: true });
      const { count: teachersCount } = await supabase.from("teachers" as never).select("*", { count: 'exact', head: true });
      const { count: honorCount } = await supabase.from("honor_board" as never).select("*", { count: 'exact', head: true });
      const { count: requestsCount } = await supabase.from("contact_requests" as never).select("*", { count: 'exact', head: true });
      
      // School stats
      const { count: sysTeachersCount } = await supabase.from("profiles").select("*", { count: 'exact', head: true }).eq("role", "teacher");
      const { count: studentsCount } = await supabase.from("profiles").select("*", { count: 'exact', head: true }).eq("role", "student");
      const { count: classesCount } = await supabase.from("school_classes").select("*", { count: 'exact', head: true });
      const { count: lessonsCount } = await supabase.from("schedule").select("*", { count: 'exact', head: true });
      
      const { data: gradesData } = await supabase.from("grades").select("grade");
      let avg = "Н/Д";
      if (gradesData && gradesData.length > 0) {
        const numbers = gradesData.map(g => parseInt(g.grade)).filter(n => !isNaN(n));
        if (numbers.length > 0) {
            avg = (numbers.reduce((a, b) => a + b, 0) / numbers.length).toFixed(2);
        }
      }

      return {
        posts: postsCount || 0,
        teachers: teachersCount || 0,
        honor: honorCount || 0,
        requests: requestsCount || 0,
        sysTeachers: sysTeachersCount || 0,
        students: studentsCount || 0,
        classes: classesCount || 0,
        lessons: lessonsCount || 0,
        avgGrade: avg,
      };
    },
  });

  const { data: recentRequests = [], isLoading: loadingRequests } = useQuery<ContactRequestRow[]>({
    queryKey: ["recent_contact_requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_requests" as never)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) return [];
      return (data || []) as ContactRequestRow[];
    },
  });

  const updateRequestStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: RequestStatus }) => {
      const { error } = await supabase
        .from("contact_requests" as never)
        .update({ status } as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["recent_contact_requests"] });
      toast({ title: "Статус заявки обновлён" });
    },
    onError: (err: Error) => {
      toast({ title: "Ошибка обновления", description: err.message, variant: "destructive" });
    },
  });

  const filteredRequests = recentRequests.filter((r) => {
    const st = (r.status || "new") as RequestStatus;
    if (requestFilter === "active") return st !== "archived";
    if (requestFilter === "archived") return st === "archived";
    return true;
  });

  const cards = [
    {
      title: "Новости",
      description: "Управление новостями, событиями и импорт из VK/Telegram.",
      count: stats?.posts,
      icon: Newspaper,
      href: "/admin/news",
      addIcon: PlusCircle,
      addHref: "/admin/news",
      color: "blue",
    },
    {
      title: "Педагоги",
      description: "Список сотрудников, их должности и фотографии.",
      count: stats?.teachers,
      icon: Users,
      href: "/admin/teachers",
      addIcon: UserPlus,
      addHref: "/admin/teachers",
      color: "green",
    },
    {
      title: "Доска почета",
      description: "Список выдающихся учеников и их достижений.",
      count: stats?.honor,
      icon: Trophy,
      href: "/admin/honor",
      addIcon: PlusCircle,
      addHref: "/admin/honor",
      color: "yellow",
    },
    {
      title: "Медиа-библиотека",
      description: "Управление изображениями и файлами во всех разделах сайта.",
      count: "Storage",
      icon: Images,
      href: "/admin/media",
      color: "purple",
    },
    {
      title: "Контент страниц",
      description: "Редактирование текстов и настроек в различных секциях сайта.",
      count: "Live",
      icon: Settings,
      href: "/admin/sections",
      color: "orange",
    },
    {
      title: "Школьный журнал",
      description: "Управление классами, расписанием и оценками учеников.",
      count: "School",
      icon: BookOpen,
      href: "/school/",
      color: "indigo",
    }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <Helmet>
        <title>Панель управления</title>
      </Helmet>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-primary" />
            Дашборд
          </h1>
          <p className="text-muted-foreground mt-2">
            Отличный день для управления школой. Вот краткая сводка на сегодня:
          </p>
        </div>
      </div>

      {/* School Stats Grid */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className="bg-blue-500/5 border-blue-500/20 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-blue-600 flex items-center gap-2">
              <Users className="w-4 h-4" /> Ученики
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-950">{stats?.students ?? <Activity className="w-5 h-5 animate-spin"/>}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-emerald-500/5 border-emerald-500/20 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-emerald-600 flex items-center gap-2">
              <UserPlus className="w-4 h-4" /> Педагоги
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-950">{stats?.sysTeachers ?? <Activity className="w-5 h-5 animate-spin"/>}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-purple-500/5 border-purple-500/20 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-purple-600 flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Классы
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-950">{stats?.classes ?? <Activity className="w-5 h-5 animate-spin"/>}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-orange-500/5 border-orange-500/20 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-orange-600 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" /> Уроки в сетке
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-950">{stats?.lessons ?? <Activity className="w-5 h-5 animate-spin"/>}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-rose-500/5 border-rose-500/20 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-rose-600 flex items-center gap-2">
              <Trophy className="w-4 h-4" /> Средний балл
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-rose-950">{stats?.avgGrade ?? <Activity className="w-5 h-5 animate-spin"/>}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title} className="group relative overflow-hidden border-border/50 hover:shadow-xl hover:border-primary/20 transition-all duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <card.icon className="w-16 h-16" />
            </div>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${CARD_COLOR_CLASSES[card.color] ?? "bg-primary/10 text-primary"}`}>
                  <card.icon className="w-5 h-5" />
                </div>
                {typeof card.count === 'number' || typeof card.count === 'string' ? (
                  <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-full bg-muted">
                    {card.count}
                  </span>
                ) : (
                  <Activity className="w-3 h-3 text-muted-foreground animate-pulse" />
                )}
              </div>
              <CardTitle className="text-xl group-hover:text-primary transition-colors">{card.title}</CardTitle>
              <CardDescription className="line-clamp-2 min-h-[40px]">{card.description}</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 flex items-center gap-2">
              <Button asChild variant="default" size="sm" className="flex-1 gap-2 shadow-sm">
                <Link to={card.href}>
                  Открыть <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
              {card.addHref && (
                <Button asChild variant="outline" size="icon" className="h-9 w-9 shrink-0 hover:border-primary/50" title="Добавить">
                  <Link to={card.addHref}>
                    <card.addIcon className="w-4 h-4" />
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Contact Requests Widget */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Inbox className="w-4 h-4 text-primary" />
            Заявки с сайта
            {stats?.requests !== undefined && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-mono">
                {stats.requests}
              </span>
            )}
          </h3>
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "active", label: "Активные" },
                { id: "all", label: "Все" },
                { id: "archived", label: "Архив" },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={requestFilter === tab.id ? "default" : "outline"}
                onClick={() => setRequestFilter(tab.id)}
                className="h-7 px-3 text-xs"
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </div>
        {loadingRequests ? (
          <div className="flex justify-center py-6">
            <Activity className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : filteredRequests.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4 text-center">Заявок в этой категории нет</p>
        ) : (
          <div className="divide-y max-h-96 overflow-y-auto">
            {filteredRequests.map((r) => {
              const currentStatus = (r.status in REQUEST_STATUS_META ? r.status : "new") as RequestStatus;
              const statusMeta = REQUEST_STATUS_META[currentStatus];
              return (
                <div key={r.id} className="py-3 flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-sm">{r.name}</span>
                    <Badge variant="outline" className={`text-[10px] font-semibold ${statusMeta.badgeClass}`}>
                      {statusMeta.label}
                    </Badge>
                    <a href={`tel:${r.phone}`} className="text-xs text-primary flex items-center gap-1 hover:underline">
                      <Phone className="w-3 h-3" />{r.phone}
                    </a>
                    {r.email && (
                      <a href={`mailto:${r.email}`} className="text-xs text-primary flex items-center gap-1 hover:underline">
                        <Mail className="w-3 h-3" />{r.email}
                      </a>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                      <select
                        aria-label={`Статус заявки от ${r.name}`}
                        value={currentStatus}
                        disabled={updateRequestStatusMutation.isPending}
                        onChange={(e) =>
                          updateRequestStatusMutation.mutate({
                            id: r.id,
                            status: e.target.value as RequestStatus,
                          })
                        }
                        className="h-7 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="new">Новая</option>
                        <option value="in_progress">В работе</option>
                        <option value="scheduled">Записан на экскурсию</option>
                        <option value="archived">Архив</option>
                      </select>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(r.created_at).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  </div>
                  {r.child_age && (
                    <p className="text-xs text-muted-foreground">Возраст ребёнка: {r.child_age}</p>
                  )}
                  {r.message && (
                    <p className="text-xs text-muted-foreground line-clamp-2 flex items-start gap-1">
                      <MessageSquare className="w-3 h-3 mt-0.5 shrink-0" />{r.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 p-6 bg-primary/[0.02] border-dashed border-2">
          <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
            <div className="p-3 bg-background rounded-full shadow-sm">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">Нужна помощь?</h3>
              <p className="text-muted-foreground max-w-sm">
                Все инструкции по наполнению сайта и работе с медиа-хранилищем находятся в разделе инструкций.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/admin/instructions">Инструкции</Link>
            </Button>
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-primary" />
            Быстрые ссылки
          </h3>
          <div className="space-y-2">
            {[
              { label: "👥 Одобрить пользователей", href: "/school/admin/users" },
              { label: "Редактор Hero", href: "/admin/sections/hero" },
              { label: "Вернуться на сайт", href: "/" },
              { label: "Настройка доступа", href: "/admin/access" },
              { label: "Выйти", href: "/", isDanger: true }
            ].map((item) => (
              <Button key={item.label} variant="ghost" asChild className={`w-full justify-start text-sm h-9 ${item.isDanger ? 'text-destructive hover:text-destructive hover:bg-destructive/5' : ''}`}>
                <Link to={item.href}>{item.label}</Link>
              </Button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
