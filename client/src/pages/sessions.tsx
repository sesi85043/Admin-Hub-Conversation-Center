import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Radio,
  MoreHorizontal,
  RefreshCw,
  Clock,
  XCircle,
  UserPlus,
  Building2,
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { WhatsappSession, Department, TeamMember } from "@shared/schema";

function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    case "pending":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
    case "expired":
      return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
    default:
      return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
  }
}

function formatTimeAgo(date: Date | string | null) {
  if (!date) return "Never";
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

interface TransferDialogProps {
  isOpen: boolean;
  onClose: () => void;
  session: WhatsappSession | null;
  departments: Department[];
  agents: TeamMember[];
}

function TransferDialog({ isOpen, onClose, session, departments, agents }: TransferDialogProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [selectedAgent, setSelectedAgent] = useState<string>("");

  const filteredAgents = agents.filter(
    (a) => a.departmentId === selectedDepartment && a.isActive
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer Conversation</DialogTitle>
          <DialogDescription>
            Assign this conversation to a different department or agent
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Department</label>
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger data-testid="select-transfer-department">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Agent (Optional)</label>
            <Select
              value={selectedAgent}
              onValueChange={setSelectedAgent}
              disabled={!selectedDepartment}
            >
              <SelectTrigger data-testid="select-transfer-agent">
                <SelectValue placeholder="Select agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Leave Unassigned</SelectItem>
                {filteredAgents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.firstName} {agent.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!selectedDepartment} data-testid="button-confirm-transfer">
            Transfer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SessionsTable({ 
  sessions, 
  departments, 
  agents, 
  isLoading,
  onTransfer,
}: { 
  sessions: WhatsappSession[];
  departments: Department[];
  agents: TeamMember[];
  isLoading: boolean;
  onTransfer: (session: WhatsappSession) => void;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4 border rounded-md">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-8 w-8 ml-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Radio className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium mb-2">No sessions found</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          WhatsApp conversation sessions will appear here when customers start chatting
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Contact</TableHead>
          <TableHead>Department</TableHead>
          <TableHead>Agent</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Phase</TableHead>
          <TableHead>Messages</TableHead>
          <TableHead>Last Activity</TableHead>
          <TableHead className="w-[50px]"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sessions.map((session) => {
          const department = departments.find((d) => d.id === session.departmentId);
          const agent = agents.find((a) => a.id === session.assignedAgentId);

          return (
            <TableRow key={session.id} data-testid={`session-row-${session.id}`}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                    {session.contactName?.charAt(0) || session.contactPhone.slice(-2)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {session.contactName || session.contactPhone}
                    </p>
                    <p className="text-xs text-muted-foreground">{session.contactPhone}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                {department ? (
                  <Badge
                    variant="outline"
                    style={{ borderColor: department.color, color: department.color }}
                  >
                    {department.code.toUpperCase()}
                  </Badge>
                ) : (
                  <span className="text-sm text-muted-foreground">Unassigned</span>
                )}
              </TableCell>
              <TableCell>
                {agent ? (
                  <span className="text-sm">
                    {agent.firstName} {agent.lastName}
                  </span>
                ) : (
                  <span className="text-sm text-muted-foreground">Unassigned</span>
                )}
              </TableCell>
              <TableCell>
                <Badge className={`${getStatusColor(session.status)}`}>
                  {session.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {session.conversationPhase}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="text-sm">{session.messageCount || 0}</span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatTimeAgo(session.lastActivityAt)}
                </div>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" data-testid={`session-menu-${session.id}`}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onTransfer(session)}>
                      <Building2 className="h-4 w-4 mr-2" />
                      Transfer
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Assign Agent
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">
                      <XCircle className="h-4 w-4 mr-2" />
                      End Session
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export default function Sessions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [transferSession, setTransferSession] = useState<WhatsappSession | null>(null);

  const { data: sessions = [], isLoading: sessionsLoading, refetch } = useQuery<WhatsappSession[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: departments = [] } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: teamMembers = [] } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  const filteredSessions = sessions.filter((session) => {
    const matchesSearch =
      session.contactName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.contactPhone.includes(searchQuery);
    const matchesStatus = statusFilter === "all" || session.status === statusFilter;
    const matchesDepartment =
      departmentFilter === "all" || session.departmentId === departmentFilter;
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const activeSessions = sessions.filter((s) => s.status === "active").length;
  const pendingSessions = sessions.filter((s) => s.status === "pending").length;
  const expiredSessions = sessions.filter((s) => s.status === "expired").length;

  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Session Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor and manage WhatsApp conversation sessions
          </p>
        </div>
        <Button onClick={() => refetch()} variant="outline" data-testid="button-refresh-sessions">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Sessions</p>
                <p className="text-2xl font-bold">{sessions.length}</p>
              </div>
              <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                <Radio className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">{activeSessions}</p>
              </div>
              <div className="h-10 w-10 rounded-md bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingSessions}</p>
              </div>
              <div className="h-10 w-10 rounded-md bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-gray-500">{expiredSessions}</p>
              </div>
              <div className="h-10 w-10 rounded-md bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-gray-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg">All Sessions</CardTitle>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search contacts..."
                  className="pl-9 w-[200px]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-sessions"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-department-filter">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <SessionsTable
            sessions={filteredSessions}
            departments={departments}
            agents={teamMembers}
            isLoading={sessionsLoading}
            onTransfer={setTransferSession}
          />
        </CardContent>
      </Card>

      <TransferDialog
        isOpen={!!transferSession}
        onClose={() => setTransferSession(null)}
        session={transferSession}
        departments={departments}
        agents={teamMembers}
      />
    </div>
  );
}
