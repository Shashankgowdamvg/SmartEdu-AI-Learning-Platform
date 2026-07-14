import { ReactNode, useState, useRef, useEffect, useMemo } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Bell, Search, Settings, LogOut, User, Calendar } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const searchablePages = [
  { label: "Dashboard", path: "/dashboard", keywords: ["home", "overview", "dashboard"] },
  { label: "Courses", path: "/courses", keywords: ["course", "learn", "study", "python", "react", "web", "data", "ml", "ai", "java", "javascript", "aws", "cloud", "sql", "devops", "cybersecurity"] },
  { label: "Placements", path: "/placements", keywords: ["placement", "job", "career", "hire", "company", "internship", "apply"] },
  { label: "Smart Bot", path: "/chatbot", keywords: ["chat", "bot", "ai", "ask", "help", "smart"] },
  { label: "Study Groups", path: "/groups", keywords: ["group", "study", "collaborate", "team", "peer"] },
  { label: "Events", path: "/events", keywords: ["event", "workshop", "hackathon", "webinar", "fair", "meetup"] },
  { label: "Assessments", path: "/assessments", keywords: ["assessment", "quiz", "test", "exam", "score"] },
  { label: "Settings", path: "/settings", keywords: ["setting", "profile", "account", "notification", "preference"] },
];

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [readNotifs, setReadNotifs] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Fetch user's event registrations with event details
  const { data: registeredEvents = [] } = useQuery({
    queryKey: ["notif_registered_events", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data: regs, error: regErr } = await supabase
        .from("event_registrations")
        .select("event_id, registered_at")
        .eq("user_id", user.id)
        .order("registered_at", { ascending: false });
      if (regErr) throw regErr;
      if (!regs.length) return [];
      const eventIds = regs.map((r) => r.event_id);
      const { data: events, error: evErr } = await supabase
        .from("events")
        .select("id, title, date, time, type")
        .in("id", eventIds);
      if (evErr) throw evErr;
      return regs.map((r) => {
        const event = events?.find((e) => e.id === r.event_id);
        return { ...r, event };
      }).filter((r) => r.event);
    },
    enabled: !!user,
  });

  // Fetch recent assessment results
  const { data: recentResults = [] } = useQuery({
    queryKey: ["notif_assessment_results", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data: results, error: resErr } = await supabase
        .from("assessment_results")
        .select("score, completed_at, assessment_id")
        .eq("user_id", user.id)
        .order("completed_at", { ascending: false })
        .limit(3);
      if (resErr) throw resErr;
      if (!results.length) return [];
      const assessmentIds = results.map((r) => r.assessment_id);
      const { data: assessments, error: aErr } = await supabase
        .from("assessments")
        .select("id, title")
        .in("id", assessmentIds);
      if (aErr) throw aErr;
      return results.map((r) => {
        const assessment = assessments?.find((a) => a.id === r.assessment_id);
        return { ...r, assessment };
      }).filter((r) => r.assessment);
    },
    enabled: !!user,
  });

  const notifications = useMemo(() => {
    const notifs: { id: string; text: string; time: string; unread: boolean; icon: "event" | "score" }[] = [];

    // Event notifications
    registeredEvents.forEach((reg) => {
      if (!reg.event) return;
      notifs.push({
        id: `event-${reg.event_id}`,
        text: `📅 Upcoming: "${reg.event.title}" on ${reg.event.date} at ${reg.event.time}`,
        time: `Registered ${new Date(reg.registered_at).toLocaleDateString()}`,
        unread: true,
        icon: "event",
      });
    });

    // Assessment result notifications
    recentResults.forEach((res) => {
      if (!res.assessment) return;
      notifs.push({
        id: `score-${res.assessment_id}`,
        text: `🏆 You scored ${res.score}% on "${res.assessment.title}"`,
        time: new Date(res.completed_at).toLocaleDateString(),
        unread: true,
        icon: "score",
      });
    });

    return notifs;
  }, [registeredEvents, recentResults]);

  const filteredPages = searchQuery.trim()
    ? searchablePages.filter(
        (p) =>
          p.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.keywords.some((k) => k.includes(searchQuery.toLowerCase()))
      )
    : [];

  const unreadCount = notifications.filter((n) => n.unread && !readNotifs.includes(n.id)).length;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowSearchResults(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfileMenu(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleMarkAllRead = () => {
    setReadNotifs(notifications.map((n) => n.id));
  };

  return (
    <TooltipProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-muted/30">
          <DashboardSidebar />
          <div className="flex-1 flex flex-col">
            <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 gap-4">
              <div className="flex items-center gap-3">
                <SidebarTrigger />
                <div ref={searchRef} className="relative">
                  <div className="flex items-center gap-3 bg-muted rounded-full px-4 py-2">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search courses, topics..."
                      className="bg-transparent border-none outline-none text-sm w-48 md:w-64 text-foreground placeholder:text-muted-foreground"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowSearchResults(true);
                      }}
                      onFocus={() => searchQuery && setShowSearchResults(true)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && filteredPages.length > 0) {
                          navigate(filteredPages[0].path);
                          setSearchQuery("");
                          setShowSearchResults(false);
                        }
                      }}
                    />
                  </div>
                  {showSearchResults && filteredPages.length > 0 && (
                    <div className="absolute top-full mt-2 left-0 w-72 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
                      {filteredPages.map((page) => (
                        <button
                          key={page.path}
                          className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center gap-3"
                          onClick={() => {
                            navigate(page.path);
                            setSearchQuery("");
                            setShowSearchResults(false);
                          }}
                        >
                          <Search className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium text-foreground">{page.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {showSearchResults && searchQuery && filteredPages.length === 0 && (
                    <div className="absolute top-full mt-2 left-0 w-72 bg-card border border-border rounded-xl shadow-lg z-50 p-4">
                      <p className="text-sm text-muted-foreground">No results found for "{searchQuery}"</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                {/* Notifications */}
                <div ref={notifRef} className="relative">
                  <button
                    className="relative text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => {
                      setShowNotifications(!showNotifications);
                      setShowProfileMenu(false);
                    }}
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full text-[10px] text-destructive-foreground flex items-center justify-center font-bold">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  {showNotifications && (
                    <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-xl shadow-lg z-50">
                      <div className="flex items-center justify-between p-4 border-b border-border">
                        <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
                        <button onClick={handleMarkAllRead} className="text-xs text-primary hover:underline">
                          Mark all read
                        </button>
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center">
                            <Bell className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">No notifications yet</p>
                            <p className="text-xs text-muted-foreground mt-1">Register for events or take assessments to see updates here</p>
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n.id}
                              className={`w-full text-left px-4 py-3 border-b border-border last:border-none hover:bg-muted/50 transition-colors ${
                                n.unread && !readNotifs.includes(n.id) ? "bg-primary/5" : ""
                              }`}
                              onClick={() => {
                                setReadNotifs((prev) => [...prev, n.id]);
                                if (n.icon === "event") {
                                  navigate("/events");
                                  setShowNotifications(false);
                                } else if (n.icon === "score") {
                                  navigate("/assessments");
                                  setShowNotifications(false);
                                }
                              }}
                            >
                              <p className="text-sm text-foreground">{n.text}</p>
                              <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile */}
                <div ref={profileRef} className="relative">
                  <button
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => {
                      setShowProfileMenu(!showProfileMenu);
                      setShowNotifications(false);
                    }}
                  >
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold">
                      {(profile?.display_name || "S")[0].toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-foreground hidden md:block">
                      {profile?.display_name || "Student"}
                    </span>
                  </button>
                  {showProfileMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
                      <button
                        className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center gap-3 text-sm text-foreground"
                        onClick={() => { navigate("/settings"); setShowProfileMenu(false); }}
                      >
                        <User className="w-4 h-4" /> My Profile
                      </button>
                      <button
                        className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center gap-3 text-sm text-foreground"
                        onClick={() => { navigate("/settings"); setShowProfileMenu(false); }}
                      >
                        <Settings className="w-4 h-4" /> Settings
                      </button>
                      <button
                        className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center gap-3 text-sm text-destructive border-t border-border"
                        onClick={async () => { await signOut(); navigate("/"); }}
                      >
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </header>
            <main className="flex-1 p-6 overflow-auto">{children}</main>
          </div>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
};

export default DashboardLayout;
