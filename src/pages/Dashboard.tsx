import { useMemo } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { BookOpen, Users, Calendar as CalendarIcon, Trophy, Clock, ArrowRight, CheckCircle, CalendarCheck, TrendingUp, GraduationCap, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { Calendar } from "@/components/ui/calendar";

const gradientColors = [
  "from-purple-500 to-pink-500",
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-500",
  "from-blue-500 to-cyan-500",
  "from-rose-400 to-red-500",
  "from-indigo-500 to-violet-500",
];

const learningPlan = [
  { title: "Life Group", type: "Group Session", time: "10:00 AM", members: 5, status: "active" },
  { title: "Web Development", type: "Course", time: "2:00 PM", members: 12, status: "upcoming" },
  { title: "Data Science", type: "Workshop", time: "4:30 PM", members: 8, status: "upcoming" },
];


const Dashboard = () => {
  const { user } = useAuth();

  const { data: assessmentResults = [] } = useQuery({
    queryKey: ["dashboard_assessment_results"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("assessment_results")
        .select("score, completed_at, assessment_id")
        .eq("user_id", user.id)
        .order("completed_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: assessments = [] } = useQuery({
    queryKey: ["dashboard_assessments"],
    queryFn: async () => {
      const { data, error } = await supabase.from("assessments").select("id, title, difficulty").order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const { data: eventRegistrations = [] } = useQuery({
    queryKey: ["dashboard_event_registrations"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("event_registrations")
        .select("event_id, registered_at")
        .eq("user_id", user.id)
        .order("registered_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["dashboard_events"],
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("id, title, date, type").order("date");
      if (error) throw error;
      return data;
    },
  });

  const { data: enrollments = [] } = useQuery({
    queryKey: ["dashboard_enrollments"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("enrollments")
        .select("course_id, progress, enrolled_at")
        .eq("user_id", user.id)
        .order("enrolled_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: courses = [] } = useQuery({
    queryKey: ["dashboard_courses"],
    queryFn: async () => {
      const { data, error } = await supabase.from("courses").select("id, title, category, difficulty").order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const avgScore = assessmentResults.length > 0
    ? Math.round(assessmentResults.reduce((sum, r) => sum + r.score, 0) / assessmentResults.length)
    : 0;

  const registeredEvents = events.filter((e) => eventRegistrations.some((r) => r.event_id === e.id));
  const recentResults = assessmentResults.slice(0, 5).map((r) => ({
    ...r,
    title: assessments.find((a) => a.id === r.assessment_id)?.title || "Assessment",
  }));

  const chartData = [...assessmentResults]
    .sort((a, b) => new Date(a.completed_at).getTime() - new Date(b.completed_at).getTime())
    .map((r) => ({
      name: assessments.find((a) => a.id === r.assessment_id)?.title?.split(" ").slice(0, 2).join(" ") || "Test",
      score: r.score,
      date: new Date(r.completed_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    }));

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Continue your learning journey.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">Assessments Done</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{assessmentResults.length}</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-accent" />
              </div>
              <span className="text-sm text-muted-foreground">Avg Score</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{avgScore}%</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <CalendarCheck className="w-5 h-5 text-emerald-500" />
              </div>
              <span className="text-sm text-muted-foreground">Events Registered</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{eventRegistrations.length}</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-amber-500" />
              </div>
              <span className="text-sm text-muted-foreground">Total Assessments</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{assessments.length}</p>
          </div>
        </div>

        {/* Score Trend Chart */}
        {chartData.length > 1 && (
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">Score Trend</h2>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--foreground))",
                  }}
                  formatter={(value: number) => [`${value}%`, "Score"]}
                  labelFormatter={(label) => `${label}`}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.5}
                  fill="url(#scoreGradient)"
                  dot={{ r: 4, fill: "hsl(var(--primary))", strokeWidth: 2, stroke: "hsl(var(--card))" }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Enrolled Courses Progress */}
        {enrollments.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">My Courses</h2>
              </div>
              <Link to="/courses">
                <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                  All courses <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrollments.map((enrollment) => {
                const course = courses.find((c) => c.id === enrollment.course_id);
                if (!course) return null;
                return (
                  <Link to={`/courses/${course.id}`} key={enrollment.course_id}>
                    <div className="bg-card rounded-xl border border-border p-5 hover:shadow-sm transition-shadow">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-sm font-semibold text-foreground truncate">{course.title}</h3>
                        <span className="text-xs font-bold text-primary ml-2 shrink-0">{enrollment.progress}%</span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">{course.category} · {course.difficulty}</p>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${enrollment.progress}%`,
                            background: enrollment.progress === 100
                              ? "hsl(var(--accent))"
                              : "hsl(var(--primary))",
                          }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {enrollment.progress === 100 ? "✓ Completed" : enrollment.progress > 0 ? "In progress" : "Not started"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Recommended For You */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Recommended For You</h2>
          </div>
          {(() => {
            const enrolledIds = new Set(enrollments.map((e) => e.course_id));
            const recommended = courses.filter((c) => !enrolledIds.has(c.id)).slice(0, 6);
            if (recommended.length === 0) return (
              <p className="text-sm text-muted-foreground">You've enrolled in all available courses! 🎉</p>
            );
            return (
              <div className="grid md:grid-cols-3 gap-4">
                {recommended.map((course, i) => (
                  <Link to={`/courses/${course.id}`} key={course.id}>
                    <div className={`bg-gradient-to-br ${gradientColors[i % gradientColors.length]} rounded-xl p-6 text-primary-foreground hover:scale-[1.02] transition-transform cursor-pointer`}>
                      <h3 className="text-lg font-semibold mb-2">{course.title}</h3>
                      <div className="flex items-center gap-2 text-sm opacity-80">
                        <BookOpen className="w-4 h-4" />
                        {course.category} · {course.difficulty}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            );
          })()}
        </div>

        {/* Quick nav tabs */}
        <div className="flex gap-2 flex-wrap">
          {[
            { label: "Today's Task", icon: Clock },
            { label: "Placements", icon: Trophy, path: "/placements" },
            { label: "Group Discussion", icon: Users, path: "/groups" },
            { label: "Events", icon: CalendarIcon, path: "/events" },
          ].map((tab, i) => (
            <Link to={tab.path || "#"} key={i}>
              <Button variant={i === 0 ? "default" : "outline"} className="rounded-full gap-2">
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </Button>
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Assessment Scores */}
          <div className="lg:col-span-2 space-y-6">
            {recentResults.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground">Recent Assessment Scores</h2>
                  <Link to="/assessments">
                    <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                      View all <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </div>
                <div className="space-y-3">
                  {recentResults.map((result, i) => (
                    <div key={i} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          result.score >= 80 ? "bg-emerald-500/10" : result.score >= 50 ? "bg-amber-500/10" : "bg-destructive/10"
                        }`}>
                          <Trophy className={`w-5 h-5 ${
                            result.score >= 80 ? "text-emerald-500" : result.score >= 50 ? "text-amber-500" : "text-destructive"
                          }`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{result.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(result.completed_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className={`text-lg font-bold ${
                        result.score >= 80 ? "text-emerald-500" : result.score >= 50 ? "text-amber-500" : "text-destructive"
                      }`}>
                        {result.score}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Learning Plan */}
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-4">My Learning Plan</h2>
              <div className="bg-card rounded-xl border border-border overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Activity</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Type</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Time</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Members</th>
                    </tr>
                  </thead>
                  <tbody>
                    {learningPlan.map((item, i) => (
                      <tr key={i} className="border-b border-border last:border-none hover:bg-muted/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <BookOpen className="w-4 h-4 text-primary" />
                            </div>
                            <span className="text-sm font-medium text-foreground">{item.title}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{item.type}</td>
                        <td className="p-4 text-sm text-muted-foreground">{item.time}</td>
                        <td className="p-4">
                          <div className="flex -space-x-2">
                            {Array.from({ length: Math.min(item.members, 3) }).map((_, j) => (
                              <div key={j} className="w-6 h-6 rounded-full bg-primary/20 border-2 border-card" />
                            ))}
                            {item.members > 3 && (
                              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground border-2 border-card">
                                +{item.members - 3}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Registered Events */}
            {registeredEvents.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground">My Events</h2>
                  <Link to="/events">
                    <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                      View all <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </div>
                <div className="space-y-3">
                  {registeredEvents.slice(0, 4).map((event, i) => (
                    <div key={i} className="bg-card rounded-xl p-4 border border-border hover:shadow-sm transition-shadow">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-foreground">{event.title}</p>
                          <p className="text-xs text-muted-foreground">{event.date}</p>
                        </div>
                        <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
                          {event.type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upcoming Tests Calendar */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <CalendarIcon className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Upcoming Tests</h2>
              </div>
              <div className="bg-card rounded-xl border border-border p-3 overflow-hidden">
                <div className="flex justify-center [&_.rdp]:w-full [&_.rdp-months]:w-full [&_.rdp-month]:w-full [&_.rdp-table]:w-full [&_.rdp-head_cell]:w-auto [&_.rdp-cell]:w-auto [&_.rdp-day]:h-8 [&_.rdp-day]:w-8">
                  <Calendar
                    mode="multiple"
                    selected={(() => {
                      const dates: Date[] = [];
                      assessments.forEach((_, idx) => {
                        const d = new Date();
                        d.setDate(d.getDate() + (idx * 3) + 1);
                        dates.push(d);
                      });
                      return dates;
                    })()}
                    className="pointer-events-auto p-2"
                    modifiersStyles={{
                      selected: {
                        backgroundColor: "hsl(var(--primary))",
                        color: "hsl(var(--primary-foreground))",
                        fontWeight: "bold",
                      },
                    }}
                  />
                </div>
                <div className="mt-3 space-y-2 px-1">
                  {assessments.slice(0, 3).map((assessment, idx) => {
                    const testDate = new Date();
                    testDate.setDate(testDate.getDate() + (idx * 3) + 1);
                    return (
                      <Link to="/assessments" key={assessment.id}>
                        <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-foreground truncate">{assessment.title}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {testDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {assessment.difficulty}
                            </p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
