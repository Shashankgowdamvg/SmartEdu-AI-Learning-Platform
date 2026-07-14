import DashboardLayout from "@/components/DashboardLayout";
import { BookOpen, Clock, Users, Search, Filter, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const categoryColors: Record<string, string> = {
  "Computer Science": "from-emerald-400 to-teal-500",
  "Personal Development": "from-purple-500 to-pink-500",
  "Business and Marketing": "from-amber-400 to-orange-500",
};

const difficultyColor: Record<string, string> = {
  Beginner: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  Intermediate: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Advanced: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

const CoursePage = () => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: async () => {
      const { data, error } = await supabase.from("courses").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const { data: enrollments = [] } = useQuery({
    queryKey: ["enrollments"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from("enrollments").select("course_id, progress").eq("user_id", user.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const enrollMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const { error } = await supabase.from("enrollments").insert({ course_id: courseId, user_id: user!.id, progress: 0 });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard_enrollments"] });
    },
  });

  const categories = ["All", ...Array.from(new Set(courses.map((c) => c.category)))];

  const filtered = courses.filter((c) => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) || (c.description || "").toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === "All" || c.category === activeCategory;
    return matchSearch && matchCategory;
  });

  const isEnrolled = (courseId: string) => enrollments.some((e) => e.course_id === courseId);
  const getProgress = (courseId: string) => enrollments.find((e) => e.course_id === courseId)?.progress ?? 0;

  const handleEnroll = (e: React.MouseEvent, courseId: string, title: string) => {
    e.preventDefault();
    e.stopPropagation();
    enrollMutation.mutate(courseId);
    toast.success(`Enrolled in ${title}!`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Course Catalog</h1>
          <p className="text-muted-foreground">Explore {courses.length}+ courses across multiple disciplines</p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 h-10 border-border" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <Button key={cat} variant={activeCategory === cat ? "default" : "outline"} size="sm" className="rounded-full" onClick={() => setActiveCategory(cat)}>
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((course) => {
              const enrolled = isEnrolled(course.id);
              const progress = getProgress(course.id);
              return (
                <Link to={`/courses/${course.id}`} key={course.id}>
                  <div className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-md hover:border-primary/30 transition-all group">
                    <div className={`h-28 bg-gradient-to-br ${categoryColors[course.category] || "from-slate-400 to-slate-600"} flex items-center justify-center relative`}>
                      <BookOpen className="w-10 h-10 text-white/80 group-hover:scale-110 transition-transform" />
                      {enrolled && (
                        <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-white" />
                          <span className="text-xs text-white font-medium">{progress}%</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{course.category}</Badge>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${difficultyColor[course.difficulty] || ""}`}>{course.difficulty}</span>
                      </div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{course.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">{course.description}</p>
                      {enrolled ? (
                        <div className="pt-2 space-y-1.5">
                          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                          </div>
                          <p className="text-xs text-muted-foreground">{progress === 100 ? "✓ Completed" : "Continue learning →"}</p>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          className="rounded-full w-full mt-1"
                          onClick={(e) => handleEnroll(e, course.id, course.title)}
                        >
                          Enroll Now
                        </Button>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No courses found matching your search.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CoursePage;
