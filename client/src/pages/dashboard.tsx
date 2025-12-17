import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MessageSquare,
  Users,
  Radio,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import type { WhatsappSession, TeamMember, Department } from "@shared/schema";

interface StatsCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  isLoading?: boolean;
}

function StatsCard({ title, value, description, icon, trend, isLoading }: StatsCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-16 mb-1" />
          <Skeleton className="h-3 w-32" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-2xl font-bold">{value}</div>
          {trend && (
            <div
              className={`flex items-center text-xs font-medium ${
                trend.isPositive ? "text-green-600" : "text-red-600"
              }`}
            >
              {trend.isPositive ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {trend.value}%
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

function RecentSessionsList({ sessions, isLoading }: { sessions?: WhatsappSession[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-md border">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (!sessions || sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
          <MessageSquare className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="text-sm font-medium mb-1">No active sessions</h3>
        <p className="text-xs text-muted-foreground">
          New conversations will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sessions.slice(0, 5).map((session) => (
        <div
          key={session.id}
          className="flex items-center gap-3 p-3 rounded-md border hover-elevate cursor-pointer"
          data-testid={`session-item-${session.id}`}
        >
          <div className="relative">
            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
              {session.contactName?.charAt(0) || session.contactPhone.slice(-2)}
            </div>
            <div
              className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card ${
                session.status === "active" ? "bg-status-online" : "bg-status-offline"
              }`}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {session.contactName || session.contactPhone}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {session.conversationPhase}
            </p>
          </div>
          <Badge
            variant="secondary"
            className={`text-xs ${
              session.status === "active"
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            {session.status}
          </Badge>
        </div>
      ))}
    </div>
  );
}

function OnlineAgentsList({ agents, isLoading }: { agents?: TeamMember[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-2 w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const onlineAgents = agents?.filter((a) => a.isOnline) || [];

  if (onlineAgents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center mb-3">
          <Users className="h-5 w-5 text-muted-foreground" />
        </div>
        <p className="text-xs text-muted-foreground">No agents online</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {onlineAgents.map((agent) => (
        <div
          key={agent.id}
          className="flex items-center gap-3 p-2 rounded-md"
          data-testid={`agent-item-${agent.id}`}
        >
          <div className="relative">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
              {agent.firstName.charAt(0)}
              {agent.lastName.charAt(0)}
            </div>
            <div className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-status-online border border-card" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {agent.firstName} {agent.lastName}
            </p>
            <p className="text-xs text-muted-foreground capitalize">{agent.role}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data: sessions, isLoading: sessionsLoading } = useQuery<WhatsappSession[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: teamMembers, isLoading: teamLoading } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  const { data: departments } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const activeSessions = sessions?.filter((s) => s.status === "active").length || 0;
  const totalMessages = sessions?.reduce((acc, s) => acc + (s.messageCount || 0), 0) || 0;
  const onlineAgents = teamMembers?.filter((m) => m.isOnline).length || 0;

  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Overview of your conversation management system
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Active Sessions"
          value={activeSessions}
          description="Currently active conversations"
          icon={<Radio className="h-4 w-4 text-muted-foreground" />}
          trend={{ value: 12, isPositive: true }}
          isLoading={sessionsLoading}
        />
        <StatsCard
          title="Messages Today"
          value={totalMessages}
          description="Total messages processed"
          icon={<MessageSquare className="h-4 w-4 text-muted-foreground" />}
          trend={{ value: 8, isPositive: true }}
          isLoading={sessionsLoading}
        />
        <StatsCard
          title="Agents Online"
          value={onlineAgents}
          description={`of ${teamMembers?.length || 0} total agents`}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          isLoading={teamLoading}
        />
        <StatsCard
          title="Avg Response Time"
          value="2.4m"
          description="Average first response"
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
          trend={{ value: 5, isPositive: false }}
          isLoading={false}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Recent Sessions</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Latest WhatsApp conversations
              </p>
            </div>
            <Badge variant="outline" className="font-normal">
              <TrendingUp className="h-3 w-3 mr-1" />
              Live
            </Badge>
          </CardHeader>
          <CardContent>
            <RecentSessionsList sessions={sessions} isLoading={sessionsLoading} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Online Agents</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Team members currently available
            </p>
          </CardHeader>
          <CardContent>
            <OnlineAgentsList agents={teamMembers} isLoading={teamLoading} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Departments</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Active routing destinations
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {departments?.map((dept) => (
                <div
                  key={dept.id}
                  className="flex items-center justify-between p-3 rounded-md border"
                  data-testid={`dept-item-${dept.code}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-8 w-8 rounded-md flex items-center justify-center text-xs font-bold uppercase"
                      style={{ backgroundColor: `${dept.color}20`, color: dept.color }}
                    >
                      {dept.code}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{dept.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {sessions?.filter((s) => s.departmentId === dept.id).length || 0} active
                      </p>
                    </div>
                  </div>
                  <Badge variant={dept.isActive ? "default" : "secondary"}>
                    {dept.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              )) || (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No departments configured</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Session Status</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Conversation flow breakdown
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Active", count: sessions?.filter((s) => s.status === "active").length || 0, color: "bg-green-500" },
                { label: "Pending", count: sessions?.filter((s) => s.status === "pending").length || 0, color: "bg-yellow-500" },
                { label: "Assigned", count: sessions?.filter((s) => s.assignedAgentId).length || 0, color: "bg-blue-500" },
                { label: "Expired", count: sessions?.filter((s) => s.status === "expired").length || 0, color: "bg-gray-500" },
              ].map((item) => (
                <div key={item.label} className="p-4 rounded-md border text-center">
                  <div className={`h-2 w-2 rounded-full ${item.color} mx-auto mb-2`} />
                  <p className="text-2xl font-bold">{item.count}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
