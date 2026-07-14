import DashboardLayout from "@/components/DashboardLayout";
import { MapPin, Clock, Heart, Briefcase, Send, Search, Filter, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const sidebarTabs = ["All Jobs", "Full-time", "Internship"];

// Maps course/assessment categories to relevant job roles
const categoryRoleMap: Record<string, string[]> = {
  "Computer Science": ["Software Engineer", "Software Development Engineer", "Backend Engineer", "Backend Developer", "Frontend Developer", "Frontend Engineer", "Frontend Intern", "Full Stack Developer", "Full Stack Intern", "Platform Engineer", "Product Engineer", "Systems Engineer", "Mobile Developer", "Mobile Dev Intern"],
  "AI/ML": ["Machine Learning Engineer", "ML Engineer", "ML Intern", "Data Science Intern", "Research Scientist", "Data Analyst", "Data Engineer", "CUDA Developer"],
  "Web": ["Frontend Developer", "Frontend Engineer", "Frontend Intern", "Full Stack Developer", "Full Stack Intern", "Product Engineer", "Product Designer", "UI/UX Designer", "Mobile Developer"],
  "Programming": ["Software Engineer", "Software Development Engineer", "Backend Engineer", "Backend Developer", "Frontend Developer", "Full Stack Developer", "Platform Engineer", "Systems Engineer"],
  "Database": ["Data Engineer", "Data Analyst", "Backend Engineer", "Full Stack Developer", "Software Engineer"],
  "Cloud": ["Cloud Engineer", "Cloud Solutions Architect", "DevOps Engineer", "Platform Engineer", "Systems Engineer"],
  "DevOps": ["DevOps Engineer", "Cloud Engineer", "Cloud Solutions Architect", "Platform Engineer", "Systems Engineer", "QA Engineer"],
  "Business": ["Management Consultant", "Product Designer", "Content Developer"],
  "Business and Marketing": ["Management Consultant", "Product Designer", "Content Developer"],
  "Management": ["Management Consultant", "Product Designer"],
  "Personal Development": ["Content Developer", "Product Designer", "Management Consultant"],
};

const PlacementsPage = () => {
  const [activeTab, setActiveTab] = useState("All Jobs");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: placements = [] } = useQuery({
    queryKey: ["placements"],
    queryFn: async () => {
      const { data, error } = await supabase.from("placements").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["job_applications"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from("job_applications").select("placement_id").eq("user_id", user.id);
      if (error) throw error;
      return data.map((a) => a.placement_id);
    },
    enabled: !!user,
  });

  // Fetch enrolled course categories
  const { data: enrolledCategories = [] } = useQuery({
    queryKey: ["enrolled_categories", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data: enrollments, error: eErr } = await supabase
        .from("enrollments")
        .select("course_id")
        .eq("user_id", user.id);
      if (eErr) throw eErr;
      if (!enrollments.length) return [];
      const courseIds = enrollments.map((e) => e.course_id);
      const { data: courses, error: cErr } = await supabase
        .from("courses")
        .select("category")
        .in("id", courseIds);
      if (cErr) throw cErr;
      return [...new Set(courses.map((c) => c.category))];
    },
    enabled: !!user,
  });

  // Fetch assessment scores by category
  const { data: assessmentData = [] } = useQuery({
    queryKey: ["assessment_categories", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data: results, error: rErr } = await supabase
        .from("assessment_results")
        .select("assessment_id, score")
        .eq("user_id", user.id);
      if (rErr) throw rErr;
      if (!results.length) return [];
      const assessmentIds = [...new Set(results.map((r) => r.assessment_id))];
      const { data: assessments, error: aErr } = await supabase
        .from("assessments")
        .select("id, category")
        .in("id", assessmentIds);
      if (aErr) throw aErr;
      // Return categories with best scores
      const catScores: Record<string, number> = {};
      for (const result of results) {
        const assessment = assessments.find((a) => a.id === result.assessment_id);
        if (assessment) {
          catScores[assessment.category] = Math.max(catScores[assessment.category] || 0, result.score);
        }
      }
      return Object.entries(catScores).map(([category, score]) => ({ category, score }));
    },
    enabled: !!user,
  });

  // Build recommended roles from user's categories
  const recommendedRoles = (() => {
    const roles = new Set<string>();
    // From enrolled courses
    for (const cat of enrolledCategories) {
      (categoryRoleMap[cat] || []).forEach((r) => roles.add(r));
    }
    // From assessments (weight higher-scoring categories more)
    for (const { category, score } of assessmentData) {
      if (score >= 30) {
        (categoryRoleMap[category] || []).forEach((r) => roles.add(r));
      }
    }
    return roles;
  })();

  const recommendedJobs = placements.filter(
    (p) => recommendedRoles.has(p.role) && !applications.includes(p.id)
  ).slice(0, 6);

  const applyMutation = useMutation({
    mutationFn: async (placementId: string) => {
      const { error } = await supabase.from("job_applications").insert({ user_id: user!.id, placement_id: placementId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job_applications"] });
      toast.success("Application submitted!");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]);
  };

  const filtered = placements
    .filter((p) => {
      if (activeTab === "Full-time") return p.job_type === "Full-time";
      if (activeTab === "Internship") return p.job_type === "Internship";
      return true;
    })
    .filter((p) =>
      p.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.location || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

  const getLogoDomain = (companyUrl: string | null, companyName: string) => {
    if (companyUrl) {
      try {
        const url = new URL(companyUrl);
        return url.hostname.replace("www.", "").replace("www2.", "");
      } catch { /* fall through */ }
    }
    const domainMap: Record<string, string> = {
      "TCS": "tcs.com", "Infosys": "infosys.com", "Wipro": "wipro.com",
      "Cognizant": "cognizant.com", "HCL Tech": "hcltech.com", "Accenture": "accenture.com",
      "Amazon": "amazon.com", "Flipkart": "flipkart.com", "Deloitte": "deloitte.com",
      "Razorpay": "razorpay.com", "Swiggy": "swiggy.com", "PhonePe": "phonepe.com",
      "Freshworks": "freshworks.com", "Zomato": "zomato.com", "Paytm": "paytm.com",
      "Ola": "olacabs.com", "Atlassian": "atlassian.com", "Salesforce": "salesforce.com",
      "Adobe": "adobe.com", "Nvidia": "nvidia.com", "Coinbase": "coinbase.com",
      "Stripe": "stripe.com", "Notion": "notion.so", "CRED": "cred.club",
      "Meesho": "meesho.com", "Zerodha": "zerodha.com", "Groww": "groww.in",
      "Unacademy": "unacademy.com", "Dunzo": "dunzo.com", "Lenskart": "lenskart.com",
      "ShareChat": "sharechat.com", "BYJU'S": "byjus.com", "Byju's": "byjus.com",
    };
    return domainMap[companyName] || null;
  };

  const CompanyLogo = ({ company, url }: { company: string; url: string | null }) => {
    const [imgError, setImgError] = useState(false);
    const domain = getLogoDomain(url, company);
    const initials = company.slice(0, 2).toUpperCase();

    if (domain && !imgError) {
      return (
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
          alt={`${company} logo`}
          className="w-12 h-12 rounded-xl object-contain bg-muted p-1.5"
          onError={() => setImgError(true)}
        />
      );
    }
    return (
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
        {initials}
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Placements</h1>
            <p className="text-muted-foreground text-sm">{filtered.length} opportunities found</p>
          </div>
          <div className="flex items-center gap-3 bg-muted rounded-full px-4 py-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search companies, roles..."
              className="bg-transparent border-none outline-none text-sm w-48 text-foreground placeholder:text-muted-foreground"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2">
          {sidebarTabs.map((tab) => (
            <Button
              key={tab}
              variant={activeTab === tab ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </Button>
          ))}
        </div>

        {recommendedJobs.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground">Recommended for You</h2>
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                Based on your courses & assessments
              </span>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedJobs.map((p) => (
                <div key={`rec-${p.id}`} className="bg-card rounded-xl border-2 border-primary/20 p-5 hover:shadow-[var(--shadow-card)] transition-shadow relative">
                  <div className="absolute top-2 right-2">
                    <span className="flex items-center gap-1 text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      <Star className="w-3 h-3 fill-current" /> Match
                    </span>
                  </div>
                  <div className="flex items-start gap-3 mb-3">
                    <CompanyLogo company={p.company_name} url={(p as any).company_url} />
                    <div>
                      <h4 className="font-semibold text-foreground">{p.company_name}</h4>
                      <p className="text-sm text-muted-foreground">{p.role}</p>
                    </div>
                  </div>
                  {p.description && (
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{p.description}</p>
                  )}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3 h-3" /> {p.location}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><Briefcase className="w-3 h-3" /> {p.salary}</span>
                  </div>
                  {(p as any).company_url ? (
                    <a href={(p as any).company_url} target="_blank" rel="noopener noreferrer" className="w-full">
                      <Button size="sm" className="rounded-full w-full gap-2">
                        Apply Now <Send className="w-3 h-3" />
                      </Button>
                    </a>
                  ) : (
                    <Button size="sm" className="rounded-full w-full gap-2" onClick={() => applyMutation.mutate(p.id)}>
                      Apply <Send className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-8 text-primary-foreground">
            <h2 className="text-2xl font-bold mb-2">Explore companies that hire for your skill</h2>
            <p className="opacity-80">Enroll in courses and take assessments to get personalized job recommendations</p>
          </div>
        )}

        <h3 className="text-lg font-semibold text-foreground">All Opportunities</h3>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p, i) => (
            <div key={p.id} className="bg-card rounded-xl border border-border p-5 hover:shadow-[var(--shadow-card)] transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <CompanyLogo company={p.company_name} url={(p as any).company_url} />
                  <div>
                    <h4 className="font-semibold text-foreground">{p.company_name}</h4>
                    <p className="text-sm text-muted-foreground">{p.role}</p>
                  </div>
                </div>
                <button
                  className={`transition-colors ${favorites.includes(p.id) ? "text-destructive" : "text-muted-foreground hover:text-destructive"}`}
                  onClick={() => toggleFavorite(p.id)}
                >
                  <Heart className={`w-5 h-5 ${favorites.includes(p.id) ? "fill-current" : ""}`} />
                </button>
              </div>
              {p.description && (
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{p.description}</p>
              )}
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3 h-3" /> {p.location}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="w-3 h-3" /> {p.job_type}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><Briefcase className="w-3 h-3" /> {p.salary}</span>
              </div>
              {p.company_url ? (
                <a href={p.company_url} target="_blank" rel="noopener noreferrer" className="w-full">
                  <Button size="sm" className="rounded-full w-full gap-2">
                    Apply Now <Send className="w-3 h-3" />
                  </Button>
                </a>
              ) : (
                <Button
                  size="sm"
                  className="rounded-full w-full gap-2"
                  variant={applications.includes(p.id) ? "secondary" : "default"}
                  disabled={applications.includes(p.id) || applyMutation.isPending}
                  onClick={() => applyMutation.mutate(p.id)}
                >
                  {applications.includes(p.id) ? "Applied ✓" : <>Apply <Send className="w-3 h-3" /></>}
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PlacementsPage;
