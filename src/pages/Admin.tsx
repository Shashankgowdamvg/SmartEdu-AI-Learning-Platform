import DashboardLayout from "@/components/DashboardLayout";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Pencil, Trash2, X, Save } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Navigate } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// ── Events Management ──
const EventsAdmin = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: "", date: "", time: "", location: "", type: "Workshop", description: "", attendees: 0 });

  const { data: events = [] } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("*").order("date");
      if (error) throw error;
      return data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("events").update(form).eq("id", editing);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("events").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success(editing ? "Event updated!" : "Event created!");
      resetForm();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("events").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event deleted!");
    },
    onError: (e) => toast.error(e.message),
  });

  const resetForm = () => {
    setForm({ title: "", date: "", time: "", location: "", type: "Workshop", description: "", attendees: 0 });
    setEditing(null);
    setCreating(false);
  };

  const startEdit = (event: typeof events[0]) => {
    setForm({ title: event.title, date: event.date, time: event.time, location: event.location, type: event.type, description: event.description || "", attendees: event.attendees });
    setEditing(event.id);
    setCreating(true);
  };

  return (
    <div className="space-y-4">
      {!creating && (
        <Button className="rounded-full gap-2" onClick={() => { resetForm(); setCreating(true); }}>
          <Plus className="w-4 h-4" /> Add Event
        </Button>
      )}

      {creating && (
        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-foreground">{editing ? "Edit Event" : "New Event"}</h3>
            <Button variant="ghost" size="sm" onClick={resetForm}><X className="w-4 h-4" /></Button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Input placeholder="Date (e.g. Apr 2, 2025)" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Input placeholder="Time (e.g. 10:00 AM)" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            <Input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Workshop", "Fair", "Hackathon", "Webinar", "Meetup"].map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input placeholder="Attendees" type="number" value={form.attendees} onChange={(e) => setForm({ ...form, attendees: parseInt(e.target.value) || 0 })} />
          </div>
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Button className="rounded-full gap-2" onClick={() => saveMutation.mutate()} disabled={!form.title.trim()}>
            <Save className="w-4 h-4" /> {editing ? "Update" : "Create"}
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {events.map((event) => (
          <div key={event.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">{event.title}</h4>
              <p className="text-sm text-muted-foreground">{event.type} · {event.date} · {event.location}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => startEdit(event)}><Pencil className="w-4 h-4" /></Button>
              <Button variant="ghost" size="sm" className="text-destructive" onClick={() => deleteMutation.mutate(event.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Study Groups Management ──
const StudyGroupsAdmin = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", topic: "", description: "", active: true });

  const { data: groups = [] } = useQuery({
    queryKey: ["study_groups"],
    queryFn: async () => {
      const { data, error } = await supabase.from("study_groups").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("study_groups").update({ ...form }).eq("id", editing);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("study_groups").insert({ ...form, members: 0, created_by: user!.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study_groups"] });
      toast.success(editing ? "Group updated!" : "Group created!");
      resetForm();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("study_groups").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study_groups"] });
      toast.success("Group deleted!");
    },
    onError: (e) => toast.error(e.message),
  });

  const resetForm = () => {
    setForm({ name: "", topic: "", description: "", active: true });
    setEditing(null);
    setCreating(false);
  };

  const startEdit = (group: typeof groups[0]) => {
    setForm({ name: group.name, topic: group.topic, description: group.description || "", active: group.active });
    setEditing(group.id);
    setCreating(true);
  };

  return (
    <div className="space-y-4">
      {!creating && (
        <Button className="rounded-full gap-2" onClick={() => { resetForm(); setCreating(true); }}>
          <Plus className="w-4 h-4" /> Add Group
        </Button>
      )}

      {creating && (
        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-foreground">{editing ? "Edit Group" : "New Group"}</h3>
            <Button variant="ghost" size="sm" onClick={resetForm}><X className="w-4 h-4" /></Button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input placeholder="Group name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
          </div>
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Active:</label>
            <Button variant={form.active ? "default" : "outline"} size="sm" className="rounded-full" onClick={() => setForm({ ...form, active: !form.active })}>
              {form.active ? "Yes" : "No"}
            </Button>
          </div>
          <Button className="rounded-full gap-2" onClick={() => saveMutation.mutate()} disabled={!form.name.trim()}>
            <Save className="w-4 h-4" /> {editing ? "Update" : "Create"}
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {groups.map((group) => (
          <div key={group.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-foreground">{group.name}</h4>
                <span className={`w-2 h-2 rounded-full ${group.active ? "bg-emerald-400" : "bg-muted-foreground/30"}`} />
              </div>
              <p className="text-sm text-muted-foreground">{group.topic} · {group.members} members</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => startEdit(group)}><Pencil className="w-4 h-4" /></Button>
              <Button variant="ghost" size="sm" className="text-destructive" onClick={() => deleteMutation.mutate(group.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Assessments Management ──
const AssessmentsAdmin = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: "", category: "General", difficulty: "Medium", duration: "30 min", questions: "[]" });

  const { data: assessments = [] } = useQuery({
    queryKey: ["assessments"],
    queryFn: async () => {
      const { data, error } = await supabase.from("assessments").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      let parsedQuestions;
      try {
        parsedQuestions = JSON.parse(form.questions);
      } catch {
        throw new Error("Invalid JSON in questions field");
      }
      const payload = { title: form.title, category: form.category, difficulty: form.difficulty, duration: form.duration, questions: parsedQuestions };
      if (editing) {
        const { error } = await supabase.from("assessments").update(payload).eq("id", editing);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("assessments").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessments"] });
      toast.success(editing ? "Assessment updated!" : "Assessment created!");
      resetForm();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("assessments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessments"] });
      toast.success("Assessment deleted!");
    },
    onError: (e) => toast.error(e.message),
  });

  const resetForm = () => {
    setForm({ title: "", category: "General", difficulty: "Medium", duration: "30 min", questions: "[]" });
    setEditing(null);
    setCreating(false);
  };

  const startEdit = (a: typeof assessments[0]) => {
    setForm({
      title: a.title,
      category: a.category,
      difficulty: a.difficulty,
      duration: a.duration,
      questions: JSON.stringify(a.questions, null, 2),
    });
    setEditing(a.id);
    setCreating(true);
  };

  return (
    <div className="space-y-4">
      {!creating && (
        <Button className="rounded-full gap-2" onClick={() => { resetForm(); setCreating(true); }}>
          <Plus className="w-4 h-4" /> Add Assessment
        </Button>
      )}

      {creating && (
        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-foreground">{editing ? "Edit Assessment" : "New Assessment"}</h3>
            <Button variant="ghost" size="sm" onClick={resetForm}><X className="w-4 h-4" /></Button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <Select value={form.difficulty} onValueChange={(v) => setForm({ ...form, difficulty: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Easy", "Medium", "Hard"].map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input placeholder="Duration (e.g. 30 min)" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Questions (JSON array)</label>
            <Textarea
              placeholder='[{"question":"...","options":["A","B","C","D"],"correct":0}]'
              value={form.questions}
              onChange={(e) => setForm({ ...form, questions: e.target.value })}
              rows={6}
              className="font-mono text-xs"
            />
          </div>
          <Button className="rounded-full gap-2" onClick={() => saveMutation.mutate()} disabled={!form.title.trim()}>
            <Save className="w-4 h-4" /> {editing ? "Update" : "Create"}
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {assessments.map((a) => {
          const qCount = Array.isArray(a.questions) ? (a.questions as unknown[]).length : 0;
          return (
            <div key={a.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
              <div>
                <h4 className="font-medium text-foreground">{a.title}</h4>
                <p className="text-sm text-muted-foreground">{a.category} · {a.difficulty} · {qCount} questions · {a.duration}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => startEdit(a)}><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => deleteMutation.mutate(a.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── Main Admin Page ──
const AdminPage = () => {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-muted-foreground text-sm">Manage events, study groups, and assessments</p>
        </div>

        <Tabs defaultValue="events">
          <TabsList>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="groups">Study Groups</TabsTrigger>
            <TabsTrigger value="assessments">Assessments</TabsTrigger>
          </TabsList>
          <TabsContent value="events" className="mt-4"><EventsAdmin /></TabsContent>
          <TabsContent value="groups" className="mt-4"><StudyGroupsAdmin /></TabsContent>
          <TabsContent value="assessments" className="mt-4"><AssessmentsAdmin /></TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default AdminPage;
