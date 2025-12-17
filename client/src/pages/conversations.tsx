import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Send,
  Phone,
  MoreVertical,
  Clock,
  Building2,
  User,
  MessageSquare,
  Filter,
} from "lucide-react";
import type { WhatsappSession, Message, Department, TeamMember } from "@shared/schema";

interface ConversationListProps {
  sessions: WhatsappSession[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  isLoading: boolean;
}

function ConversationList({ sessions, selectedId, onSelect, isLoading }: ConversationListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredSessions = sessions.filter((session) => {
    const matchesSearch =
      session.contactName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.contactPhone.includes(searchQuery);
    const matchesStatus = statusFilter === "all" || session.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b space-y-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="flex-1 p-2 space-y-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-md">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-conversations"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger data-testid="select-status-filter">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {filteredSessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-medium mb-1">No conversations found</h3>
              <p className="text-xs text-muted-foreground">
                {searchQuery ? "Try a different search term" : "Waiting for incoming messages"}
              </p>
            </div>
          ) : (
            filteredSessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSelect(session.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-md text-left transition-colors hover-elevate ${
                  selectedId === session.id
                    ? "bg-accent"
                    : ""
                }`}
                data-testid={`conversation-item-${session.id}`}
              >
                <div className="relative flex-shrink-0">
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
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate">
                      {session.contactName || session.contactPhone}
                    </p>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {session.lastActivityAt
                        ? new Date(session.lastActivityAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-xs text-muted-foreground truncate flex-1">
                      {session.conversationPhase}
                    </p>
                    {session.messageCount && session.messageCount > 0 && (
                      <Badge variant="secondary" className="text-xs px-1.5">
                        {session.messageCount}
                      </Badge>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

interface ConversationViewProps {
  session: WhatsappSession | null;
  messages: Message[];
  departments: Department[];
  agents: TeamMember[];
  isLoading: boolean;
}

function ConversationView({ session, messages, departments, agents, isLoading }: ConversationViewProps) {
  const [messageInput, setMessageInput] = useState("");

  if (!session) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <MessageSquare className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Choose a conversation from the list to view messages and respond to customers
        </p>
      </div>
    );
  }

  const department = departments.find((d) => d.id === session.departmentId);
  const assignedAgent = agents.find((a) => a.id === session.assignedAgentId);

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
              {session.contactName?.charAt(0) || session.contactPhone.slice(-2)}
            </div>
            <div
              className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background ${
                session.status === "active" ? "bg-status-online" : "bg-status-offline"
              }`}
            />
          </div>
          <div>
            <h3 className="text-sm font-medium">
              {session.contactName || session.contactPhone}
            </h3>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Phone className="h-3 w-3" />
              <span>{session.contactPhone}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {department && (
            <Badge
              variant="outline"
              style={{ borderColor: department.color, color: department.color }}
            >
              {department.code.toUpperCase()}
            </Badge>
          )}
          <Badge variant={session.status === "active" ? "default" : "secondary"}>
            {session.status}
          </Badge>
          <Button variant="ghost" size="icon" data-testid="button-conversation-menu">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
              >
                <Skeleton className={`h-12 ${i % 2 === 0 ? "w-2/3" : "w-1/2"} rounded-lg`} />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <MessageSquare className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No messages yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.direction === "outgoing" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[75%] rounded-lg px-4 py-2 ${
                    message.direction === "outgoing"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      message.direction === "outgoing"
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {message.createdAt
                      ? new Date(message.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex items-end gap-2">
          <Textarea
            placeholder="Type your message..."
            className="min-h-[44px] max-h-32 resize-none"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
              }
            }}
            data-testid="textarea-message-input"
          />
          <Button size="icon" disabled={!messageInput.trim()} data-testid="button-send-message">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

interface SessionDetailsProps {
  session: WhatsappSession | null;
  department: Department | null;
  agent: TeamMember | null;
}

function SessionDetails({ session, department, agent }: SessionDetailsProps) {
  if (!session) return null;

  return (
    <div className="w-80 border-l flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="text-sm font-medium">Session Details</h3>
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">
          <div>
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Contact Info
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="text-sm font-medium">
                    {session.contactName || "Unknown"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium">{session.contactPhone}</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Routing
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Department</p>
                  <p className="text-sm font-medium">
                    {department ? department.name : "Not assigned"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Assigned Agent</p>
                  <p className="text-sm font-medium">
                    {agent ? `${agent.firstName} ${agent.lastName}` : "Unassigned"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Session Info
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Started</p>
                  <p className="text-sm font-medium">
                    {session.createdAt
                      ? new Date(session.createdAt).toLocaleString()
                      : "Unknown"}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-md border">
                <span className="text-sm">Messages</span>
                <Badge variant="secondary">{session.messageCount || 0}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-md border">
                <span className="text-sm">Status</span>
                <Badge variant={session.status === "active" ? "default" : "secondary"}>
                  {session.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-md border">
                <span className="text-sm">Phase</span>
                <Badge variant="outline">{session.conversationPhase}</Badge>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

export default function Conversations() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<WhatsappSession[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/sessions", selectedSessionId, "messages"],
    enabled: !!selectedSessionId,
  });

  const { data: departments = [] } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: teamMembers = [] } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  const selectedSession = sessions.find((s) => s.id === selectedSessionId) || null;
  const sessionDepartment = departments.find((d) => d.id === selectedSession?.departmentId) || null;
  const sessionAgent = teamMembers.find((a) => a.id === selectedSession?.assignedAgentId) || null;

  return (
    <div className="flex-1 flex h-full overflow-hidden">
      <div className="w-80 border-r flex flex-col">
        <ConversationList
          sessions={sessions}
          selectedId={selectedSessionId}
          onSelect={setSelectedSessionId}
          isLoading={sessionsLoading}
        />
      </div>

      <ConversationView
        session={selectedSession}
        messages={messages}
        departments={departments}
        agents={teamMembers}
        isLoading={messagesLoading}
      />

      {selectedSession && (
        <SessionDetails
          session={selectedSession}
          department={sessionDepartment}
          agent={sessionAgent}
        />
      )}
    </div>
  );
}
