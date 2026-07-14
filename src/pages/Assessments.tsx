import DashboardLayout from "@/components/DashboardLayout";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trophy, Clock, CheckCircle, ArrowLeft, Search } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type QuizQuestion = { question: string; options: string[]; correct: number };

const AssessmentsPage = () => {
  const [activeQuiz, setActiveQuiz] = useState<{ id: string; title: string; questions: QuizQuestion[] } | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [currentScore, setCurrentScore] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("All");
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: assessments = [] } = useQuery({
    queryKey: ["assessments"],
    queryFn: async () => {
      const { data, error } = await supabase.from("assessments").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const { data: results = [] } = useQuery({
    queryKey: ["assessment_results"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from("assessment_results").select("*").eq("user_id", user.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const saveResultMutation = useMutation({
    mutationFn: async ({ assessmentId, score }: { assessmentId: string; score: number }) => {
      const existing = results.find((r) => r.assessment_id === assessmentId);
      if (existing) {
        const { error } = await supabase.from("assessment_results").update({ score, completed_at: new Date().toISOString() }).eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("assessment_results").insert({ assessment_id: assessmentId, user_id: user!.id, score });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessment_results"] });
    },
  });

  const filtered = assessments.filter(
    (a) =>
      (filterDifficulty === "All" || a.difficulty === filterDifficulty) &&
      a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = () => {
    if (!activeQuiz) return;
    const quiz = activeQuiz.questions;
    const correct = quiz.filter((q, i) => answers[i] === q.correct).length;
    const score = Math.round((correct / quiz.length) * 100);
    setCurrentScore(score);
    setSubmitted(true);
    saveResultMutation.mutate({ assessmentId: activeQuiz.id, score });
    toast.success(`You scored ${score}%!`);
  };

  const handleReset = () => {
    setActiveQuiz(null);
    setAnswers({});
    setSubmitted(false);
    setCurrentScore(0);
  };

  const getResult = (assessmentId: string) => results.find((r) => r.assessment_id === assessmentId);

  if (activeQuiz) {
    const quiz = activeQuiz.questions;
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <Button variant="ghost" className="gap-2" onClick={handleReset}>
            <ArrowLeft className="w-4 h-4" /> Back to Assessments
          </Button>
          <h1 className="text-2xl font-bold text-foreground">{activeQuiz.title}</h1>
          {quiz.map((q, i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-6">
              <p className="font-medium text-foreground mb-4">{i + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.options.map((opt, j) => {
                  const isSelected = answers[i] === j;
                  const isCorrect = submitted && j === q.correct;
                  const isWrong = submitted && isSelected && j !== q.correct;
                  return (
                    <button
                      key={j}
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [i]: j }))}
                      className={`w-full text-left px-4 py-3 rounded-lg border transition-all text-sm ${
                        isCorrect
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                          : isWrong
                          ? "border-destructive bg-destructive/10 text-destructive"
                          : isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:border-primary/50 text-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {!submitted ? (
            <Button className="rounded-full w-full" onClick={handleSubmit} disabled={Object.keys(answers).length < quiz.length}>
              Submit Assessment ({Object.keys(answers).length}/{quiz.length} answered)
            </Button>
          ) : (
            <div className="bg-card rounded-xl border border-border p-6 text-center">
              <Trophy className="w-12 h-12 text-accent mx-auto mb-3" />
              <p className="text-2xl font-bold text-foreground">{currentScore}%</p>
              <p className="text-muted-foreground text-sm">Assessment Complete</p>
              <Button className="rounded-full mt-4" onClick={handleReset}>Back to Assessments</Button>
            </div>
          )}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="text-2xl font-bold text-foreground">Assessments</h1>
          <div className="flex items-center gap-3 bg-muted rounded-full px-4 py-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search assessments..."
              className="bg-transparent border-none outline-none text-sm w-40 text-foreground placeholder:text-muted-foreground"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {["All", "Easy", "Medium", "Hard"].map((d) => (
            <Button key={d} variant={filterDifficulty === d ? "default" : "outline"} size="sm" className="rounded-full" onClick={() => setFilterDifficulty(d)}>
              {d}
            </Button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((assessment) => {
            const questions = (assessment.questions as unknown as QuizQuestion[]) || [];
            const hasQuiz = questions.length > 0;
            const result = getResult(assessment.id);
            const isCompleted = !!result;
            return (
              <div key={assessment.id} className="bg-card rounded-xl border border-border p-6 hover:shadow-[var(--shadow-card)] transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-foreground">{assessment.title}</h3>
                  {isCompleted && <CheckCircle className="w-5 h-5 text-emerald-500" />}
                </div>
                <div className="flex gap-3 text-sm text-muted-foreground mb-4 flex-wrap">
                  <span>{questions.length || "—"} questions</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{assessment.duration}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    assessment.difficulty === "Easy" ? "bg-emerald-100 text-emerald-700"
                      : assessment.difficulty === "Medium" ? "bg-amber-100 text-amber-700"
                      : "bg-red-100 text-red-700"
                  }`}>{assessment.difficulty}</span>
                </div>
                {isCompleted ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-accent" />
                      <span className="text-sm font-medium text-foreground">Score: {result.score}%</span>
                    </div>
                    {hasQuiz && (
                      <Button variant="outline" size="sm" className="rounded-full" onClick={() => {
                        setAnswers({});
                        setSubmitted(false);
                        setActiveQuiz({ id: assessment.id, title: assessment.title, questions });
                      }}>
                        Retake
                      </Button>
                    )}
                  </div>
                ) : (
                  <Button
                    className="rounded-full w-full"
                    onClick={() => hasQuiz ? setActiveQuiz({ id: assessment.id, title: assessment.title, questions }) : toast.info("Assessment coming soon!")}
                  >
                    {hasQuiz ? "Start Assessment" : "Coming Soon"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AssessmentsPage;
