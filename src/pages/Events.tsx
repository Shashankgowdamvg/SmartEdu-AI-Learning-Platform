import DashboardLayout from "@/components/DashboardLayout";
import { Calendar, MapPin, Clock, Users, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const types = ["All", "Workshop", "Fair", "Hackathon", "Webinar", "Meetup"];

const EventsPage = () => {
  const [activeType, setActiveType] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: events = [] } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("*").order("date");
      if (error) throw error;
      return data;
    },
  });

  const { data: registrations = [] } = useQuery({
    queryKey: ["event_registrations"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from("event_registrations").select("event_id").eq("user_id", user.id);
      if (error) throw error;
      return data.map((r) => r.event_id);
    },
    enabled: !!user,
  });

  const registerMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase.from("event_registrations").insert({ event_id: eventId, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event_registrations"] });
    },
  });

  const filtered = events
    .filter((e) => activeType === "All" || e.type === activeType)
    .filter((e) => e.title.toLowerCase().includes(searchQuery.toLowerCase()) || e.location.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleRegister = (event: { id: string; title: string }) => {
    registerMutation.mutate(event.id);
    toast.success(`Registered for ${event.title}!`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Events</h1>
            <p className="text-muted-foreground text-sm">{filtered.length} events available</p>
          </div>
          <div className="flex items-center gap-3 bg-muted rounded-full px-4 py-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search events..."
              className="bg-transparent border-none outline-none text-sm w-40 text-foreground placeholder:text-muted-foreground"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {types.map((type) => (
            <Button
              key={type}
              variant={activeType === type ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setActiveType(type)}
            >
              {type}
            </Button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((event) => {
            const isRegistered = registrations.includes(event.id);
            return (
              <div
                key={event.id}
                className={`bg-card rounded-xl border border-border p-6 hover:shadow-[var(--shadow-card)] transition-all cursor-pointer ${
                  expandedEvent === event.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setExpandedEvent(expandedEvent === event.id ? null : event.id)}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">{event.type}</span>
                  {isRegistered && (
                    <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">Registered ✓</span>
                  )}
                </div>
                <h3 className="font-semibold text-foreground text-lg mb-2">{event.title}</h3>
                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-2"><Calendar className="w-4 h-4" />{event.date}</div>
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4" />{event.time}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-4 h-4" />{event.location}</div>
                  <div className="flex items-center gap-2"><Users className="w-4 h-4" />{event.attendees + (isRegistered ? 1 : 0)} attending</div>
                </div>
                {expandedEvent === event.id && (
                  <p className="text-sm text-muted-foreground mb-4 border-t border-border pt-3">{event.description}</p>
                )}
                <div className="flex gap-2">
                  <Button
                    className="rounded-full flex-1"
                    variant={isRegistered ? "secondary" : "default"}
                    disabled={isRegistered}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRegister(event);
                    }}
                  >
                    {isRegistered ? "Registered ✓" : "Register"}
                  </Button>
                  <Button
                    className="rounded-full"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      const query = encodeURIComponent(`${event.title} ${event.type} event registration ${event.location}`);
                      window.open(`https://www.google.com/search?q=${query}`, "_blank");
                    }}
                  >
                    Find Online
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EventsPage;
