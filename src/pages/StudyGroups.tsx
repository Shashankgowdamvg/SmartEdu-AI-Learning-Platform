import DashboardLayout from "@/components/DashboardLayout";
import { Users, MessageCircle, Video, Plus, Search, X, Link, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const StudyGroupsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [newMeetingLink, setNewMeetingLink] = useState("");
  const [editingLink, setEditingLink] = useState<string | null>(null);
  const [editLinkValue, setEditLinkValue] = useState("");
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: groups = [] } = useQuery({
    queryKey: ["study_groups"],
    queryFn: async () => {
      const { data, error } = await supabase.from("study_groups").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: memberships = [] } = useQuery({
    queryKey: ["study_group_members"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from("study_group_members").select("group_id").eq("user_id", user.id);
      if (error) throw error;
      return data.map((m) => m.group_id);
    },
    enabled: !!user,
  });

  const joinMutation = useMutation({
    mutationFn: async (groupId: string) => {
      const { error } = await supabase.from("study_group_members").insert({ group_id: groupId, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study_group_members"] });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: async (groupId: string) => {
      const { error } = await supabase.from("study_group_members").delete().eq("group_id", groupId).eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study_group_members"] });
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.from("study_groups").insert({
        name: newName,
        topic: newTopic,
        description: `A new group about ${newTopic}.`,
        members: 1,
        active: true,
        created_by: user!.id,
        meeting_link: newMeetingLink.trim() || null,
      } as any).select().single();
      if (error) throw error;
      // Auto-join
      await supabase.from("study_group_members").insert({ group_id: data.id, user_id: user!.id });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study_groups"] });
      queryClient.invalidateQueries({ queryKey: ["study_group_members"] });
      setNewName("");
      setNewTopic("");
      setNewMeetingLink("");
      setShowCreate(false);
      toast.success(`Created "${newName}"!`);
    },
  });

  const filtered = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.topic.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleJoin = (group: { id: string; name: string }) => {
    joinMutation.mutate(group.id);
    toast.success(`Joined ${group.name}!`);
  };

  const handleLeave = (group: { id: string; name: string }) => {
    leaveMutation.mutate(group.id);
    toast.info(`Left ${group.name}`);
  };

  const handleCreate = () => {
    if (!newName.trim() || !newTopic.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    createMutation.mutate();
  };

  const updateMeetingLink = async (groupId: string) => {
    const { error } = await supabase.from("study_groups").update({ meeting_link: editLinkValue.trim() || null } as any).eq("id", groupId);
    if (error) { toast.error(error.message); return; }
    queryClient.invalidateQueries({ queryKey: ["study_groups"] });
    setEditingLink(null);
    setEditLinkValue("");
    toast.success("Meeting link updated!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Study Groups</h1>
            <p className="text-muted-foreground text-sm">Collaborate and learn with peers</p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 bg-muted rounded-full px-4 py-2">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search groups..."
                className="bg-transparent border-none outline-none text-sm w-32 text-foreground placeholder:text-muted-foreground"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button className="rounded-full gap-2" onClick={() => setShowCreate(!showCreate)}>
              {showCreate ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showCreate ? "Cancel" : "Create Group"}
            </Button>
          </div>
        </div>

        {showCreate && (
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-semibold text-foreground">Create New Group</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input placeholder="Group name" value={newName} onChange={(e) => setNewName(e.target.value)} />
              <Input placeholder="Topic (e.g. React Hooks)" value={newTopic} onChange={(e) => setNewTopic(e.target.value)} />
              <Input placeholder="Meeting link (Google Meet / Zoom URL)" value={newMeetingLink} onChange={(e) => setNewMeetingLink(e.target.value)} className="sm:col-span-2" />
            </div>
            <Button className="rounded-full" onClick={handleCreate}>Create & Join</Button>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((group) => {
            const isJoined = memberships.includes(group.id);
            return (
              <div key={group.id} className="bg-card rounded-xl border border-border p-6 hover:shadow-[var(--shadow-card)] transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-foreground">{group.name}</h3>
                    <p className="text-sm text-muted-foreground">Topic: {group.topic}</p>
                  </div>
                  <span className={`w-3 h-3 rounded-full mt-1 ${group.active ? "bg-emerald-400" : "bg-muted-foreground/30"}`} />
                </div>
                <p className="text-sm text-muted-foreground mb-3">{group.description}</p>
                <div className="flex items-center gap-4 mb-4">
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Users className="w-4 h-4" /> {group.members} members
                  </span>
                  {isJoined && (
                    <span className="text-xs text-emerald-600 font-medium">Joined</span>
                  )}
                </div>
                <div className="flex gap-2">
                  {isJoined ? (
                    <>
                      {editingLink === group.id ? (
                        <div className="flex gap-2 w-full">
                          <Input
                            placeholder="Paste meeting link..."
                            value={editLinkValue}
                            onChange={(e) => setEditLinkValue(e.target.value)}
                            className="text-xs h-8"
                          />
                          <Button size="sm" className="rounded-full h-8" onClick={() => updateMeetingLink(group.id)}>Save</Button>
                          <Button variant="ghost" size="sm" className="rounded-full h-8" onClick={() => setEditingLink(null)}>
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <>
                          {(group as any).meeting_link ? (
                            <a href={(group as any).meeting_link} target="_blank" rel="noopener noreferrer" className="flex-1">
                              <Button size="sm" className="rounded-full gap-1 w-full">
                                <Video className="w-3 h-3" /> Join Call <ExternalLink className="w-3 h-3" />
                              </Button>
                            </a>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-full gap-1 flex-1"
                              onClick={() => { setEditingLink(group.id); setEditLinkValue(""); }}
                            >
                              <Link className="w-3 h-3" /> Add Meeting Link
                            </Button>
                          )}
                          {group.created_by === user?.id && (group as any).meeting_link && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-full gap-1"
                              onClick={() => { setEditingLink(group.id); setEditLinkValue((group as any).meeting_link || ""); }}
                            >
                              <Link className="w-3 h-3" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="rounded-full text-destructive" onClick={() => handleLeave(group)}>
                            Leave
                          </Button>
                        </>
                      )}
                    </>
                  ) : (
                    <Button size="sm" className="rounded-full w-full" onClick={() => handleJoin(group)}>
                      Join Group
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudyGroupsPage;
