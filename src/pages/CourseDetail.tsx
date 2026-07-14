import DashboardLayout from "@/components/DashboardLayout";
import { ArrowLeft, Clock, ChevronRight, BookOpen, Users, Video, MessageSquare, FileText, Code, Lightbulb, ExternalLink, CheckCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { getResourcesForCourse, type CourseResource } from "@/data/courseResources";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [activeModule, setActiveModule] = useState(0);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ["course", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("courses").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: modules = [] } = useQuery({
    queryKey: ["course-modules", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("course_modules").select("*").eq("course_id", id!).order("order_index");
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: enrollment } = useQuery({
    queryKey: ["enrollment", id],
    queryFn: async () => {
      if (!user || !id) return null;
      const { data, error } = await supabase
        .from("enrollments")
        .select("*")
        .eq("user_id", user.id)
        .eq("course_id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!id,
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("enrollments").insert({ course_id: id!, user_id: user!.id, progress: 0 });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollment", id] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard_enrollments"] });
      toast.success("Enrolled successfully!");
    },
  });

  if (courseLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!course) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Course not found.</p>
          <Link to="/courses"><Button variant="link">Back to Courses</Button></Link>
        </div>
      </DashboardLayout>
    );
  }

  const currentModule = modules[activeModule];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/courses">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-foreground">{course.title}</h1>
              <Badge variant="secondary">{course.difficulty}</Badge>
              <Badge variant="outline">{course.category}</Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-1">{course.description}</p>
          </div>
          <div className="shrink-0">
            {enrollment ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{enrollment.progress}% complete</p>
                  <p className="text-xs text-muted-foreground">Enrolled</p>
                </div>
                <div className="w-16 h-16 rounded-full border-4 border-primary/20 flex items-center justify-center relative">
                  <svg className="w-16 h-16 absolute -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="28" fill="none" stroke="hsl(var(--primary))" strokeWidth="4"
                      strokeDasharray={`${(enrollment.progress / 100) * 175.93} 175.93`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="text-xs font-bold text-primary">{enrollment.progress}%</span>
                </div>
              </div>
            ) : (
              <Button className="rounded-full gap-2" onClick={() => enrollMutation.mutate()}>
                <CheckCircle className="w-4 h-4" /> Enroll Now
              </Button>
            )}
          </div>
        </div>

        <Tabs defaultValue="content">
          <TabsList>
            <TabsTrigger value="content">Course Content</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="quiz">Quiz</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="mt-6">
            {!enrollment && (
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 text-center mb-6">
                <BookOpen className="w-10 h-10 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-foreground mb-1">Enroll to start learning</h3>
                <p className="text-sm text-muted-foreground mb-4">Get access to all modules, resources, and quizzes.</p>
                <Button className="rounded-full" onClick={() => enrollMutation.mutate()}>Enroll Now — Free</Button>
              </div>
            )}
            {modules.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-8 text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Modules are being prepared. Check back soon!</p>
              </div>
            ) : (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                  {modules.map((mod, i) => (
                    <button
                      key={mod.id}
                      onClick={() => setActiveModule(i)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        activeModule === i
                          ? "bg-primary/5 border-primary"
                          : "bg-card border-border hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-foreground">Lesson {String(i + 1).padStart(2, "0")}</p>
                          <p className="text-xs text-muted-foreground mt-1">{mod.title}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {mod.duration && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />{mod.duration}
                            </span>
                          )}
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-2 bg-card rounded-xl border border-border p-6">
                  {currentModule && (
                    <>
                      <h2 className="text-xl font-semibold text-foreground mb-4">{currentModule.title}</h2>
                      <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-li:text-muted-foreground prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:text-foreground prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-pre:rounded-lg">
                        <ReactMarkdown>{currentModule.content || ""}</ReactMarkdown>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="resources" className="mt-6">
            <div className="bg-card rounded-xl border border-border p-6 space-y-4">
              <h2 className="text-xl font-semibold text-foreground">Learning Resources</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {getResourcesForCourse(course.title).map((resource, i) => {
                  const IconComponent = {
                    doc: BookOpen,
                    video: Video,
                    forum: MessageSquare,
                    cheatsheet: FileText,
                    exercise: Code,
                    project: Lightbulb,
                  }[resource.icon];
                  return (
                    <a
                      key={i}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <IconComponent className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-medium text-foreground">{resource.title}</p>
                            <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{resource.desc}</p>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="quiz" className="mt-6">
            <MCQQuiz courseTitle={course.title} />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

const MCQQuiz = ({ courseTitle }: { courseTitle: string }) => {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = [
    { q: `What is the primary focus of "${courseTitle}"?`, options: ["Theory only", "Hands-on learning", "Memorization", "Reading"], correct: 1 },
    { q: "Which skill is most important for this field?", options: ["Problem solving", "Speed typing", "Handwriting", "Public speaking"], correct: 0 },
    { q: "What is the best way to learn a new technology?", options: ["Watch videos only", "Read books only", "Build projects", "Take notes only"], correct: 2 },
  ];

  return (
    <div className="bg-card rounded-xl border border-border p-6 space-y-6">
      <h2 className="text-xl font-semibold text-foreground">{courseTitle} Quiz</h2>
      {questions.map((question, qi) => (
        <div key={qi} className="space-y-3">
          <p className="font-medium text-foreground">{qi + 1}. {question.q}</p>
          <div className="grid grid-cols-2 gap-2">
            {question.options.map((opt, oi) => (
              <button
                key={oi}
                onClick={() => !submitted && setSelected({ ...selected, [qi]: oi })}
                className={`text-left p-3 rounded-lg border text-sm transition-colors ${
                  selected[qi] === oi
                    ? submitted
                      ? oi === question.correct
                        ? "bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-950 dark:border-emerald-600 dark:text-emerald-300"
                        : "bg-destructive/10 border-destructive text-destructive"
                      : "bg-primary/10 border-primary text-primary"
                    : submitted && oi === question.correct
                    ? "bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-950 dark:border-emerald-600 dark:text-emerald-300"
                    : "border-border text-foreground hover:bg-muted/50"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
      <Button onClick={() => setSubmitted(true)} disabled={Object.keys(selected).length < questions.length} className="rounded-full">
        {submitted ? `Score: ${questions.filter((q, i) => selected[i] === q.correct).length}/${questions.length}` : "Submit Quiz"}
      </Button>
    </div>
  );
};

export default CourseDetail;
