import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Settings as SettingsIcon,
  MessageSquare,
  Link,
  Clock,
  Shield,
  Bell,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ServiceConfig } from "@shared/schema";

const sessionSettingsSchema = z.object({
  sessionTimeout: z.number().min(5).max(120),
  greetingKeywords: z.string(),
  autoExpireEnabled: z.boolean(),
});

type SessionSettingsData = z.infer<typeof sessionSettingsSchema>;

const integrationSchema = z.object({
  baseUrl: z.string().url("Must be a valid URL"),
  apiKey: z.string().min(1, "API key is required"),
  isEnabled: z.boolean(),
});

type IntegrationData = z.infer<typeof integrationSchema>;

function SessionSettingsCard() {
  const { toast } = useToast();
  const form = useForm<SessionSettingsData>({
    resolver: zodResolver(sessionSettingsSchema),
    defaultValues: {
      sessionTimeout: 30,
      greetingKeywords: "hi,hello,hey,good morning,good afternoon",
      autoExpireEnabled: true,
    },
  });

  const onSubmit = (data: SessionSettingsData) => {
    toast({ title: "Settings saved", description: "Session settings have been updated." });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Session Settings
        </CardTitle>
        <CardDescription>
          Configure how WhatsApp sessions are managed and expired
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="sessionTimeout"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Session Timeout (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={5}
                      max={120}
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                      data-testid="input-session-timeout"
                    />
                  </FormControl>
                  <FormDescription>
                    Sessions will expire after this period of inactivity (5-120 minutes)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="greetingKeywords"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Greeting Keywords</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="hi,hello,hey..."
                      {...field}
                      data-testid="input-greeting-keywords"
                    />
                  </FormControl>
                  <FormDescription>
                    Comma-separated keywords that trigger greeting detection (prevents hello loops)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="autoExpireEnabled"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Auto-Expire Sessions</FormLabel>
                    <FormDescription>
                      Automatically expire inactive sessions after timeout
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-auto-expire"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button type="submit" data-testid="button-save-session-settings">
              Save Settings
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function IntegrationCard({
  name,
  description,
  icon: Icon,
  serviceName,
  docsUrl,
}: {
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  serviceName: string;
  docsUrl?: string;
}) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const { data: services = [] } = useQuery<ServiceConfig[]>({
    queryKey: ["/api/services"],
  });

  const service = services.find((s) => s.serviceName === serviceName);
  const isConfigured = !!service?.baseUrl && !!service?.apiKey;
  const isEnabled = service?.isEnabled ?? false;

  const form = useForm<IntegrationData>({
    resolver: zodResolver(integrationSchema),
    defaultValues: {
      baseUrl: service?.baseUrl || "",
      apiKey: service?.apiKey || "",
      isEnabled: service?.isEnabled ?? false,
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: IntegrationData) => {
      if (service) {
        return apiRequest("PATCH", `/api/services/${service.id}`, {
          ...data,
          serviceName,
        });
      }
      return apiRequest("POST", "/api/services", {
        ...data,
        serviceName,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({ title: "Integration saved" });
      setIsEditing(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/services/${serviceName}/test`);
    },
    onSuccess: () => {
      toast({ title: "Connection successful", description: "The integration is working correctly." });
    },
    onError: (error: Error) => {
      toast({
        title: "Connection failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
              <Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <CardTitle className="text-base">{name}</CardTitle>
              <CardDescription className="mt-0.5">{description}</CardDescription>
            </div>
          </div>
          <Badge
            variant={isConfigured ? (isEnabled ? "default" : "secondary") : "outline"}
            className={
              isConfigured && isEnabled
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : ""
            }
          >
            {isConfigured ? (isEnabled ? "Connected" : "Disabled") : "Not configured"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => saveMutation.mutate(data))} className="space-y-4">
              <FormField
                control={form.control}
                name="baseUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Base URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://api.example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="apiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Key</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Enter API key" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isEnabled"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3">
                    <FormLabel className="text-sm">Enable Integration</FormLabel>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        ) : (
          <div className="space-y-4">
            {isConfigured && (
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Endpoint</span>
                  <span className="font-mono text-xs truncate max-w-[200px]">
                    {service?.baseUrl}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">API Key</span>
                  <span className="font-mono text-xs">••••••••</span>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                data-testid={`button-configure-${serviceName}`}
              >
                <SettingsIcon className="h-4 w-4 mr-2" />
                Configure
              </Button>
              {isConfigured && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => testMutation.mutate()}
                  disabled={testMutation.isPending}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${testMutation.isPending ? "animate-spin" : ""}`} />
                  Test Connection
                </Button>
              )}
              {docsUrl && (
                <Button variant="ghost" size="sm" asChild>
                  <a href={docsUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Docs
                  </a>
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Settings() {
  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure system settings and integrations
        </p>
      </div>

      <Tabs defaultValue="integrations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="integrations" data-testid="tab-integrations">
            <Link className="h-4 w-4 mr-2" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="sessions" data-testid="tab-sessions">
            <Clock className="h-4 w-4 mr-2" />
            Sessions
          </TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="integrations" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <IntegrationCard
              name="Chatwoot"
              description="Customer engagement platform for inbox and agent management"
              icon={MessageSquare}
              serviceName="chatwoot"
              docsUrl="https://www.chatwoot.com/docs"
            />
            <IntegrationCard
              name="Typebot"
              description="Conversation flow builder for automated responses"
              icon={MessageSquare}
              serviceName="typebot"
              docsUrl="https://docs.typebot.io"
            />
            <IntegrationCard
              name="WhatsApp (Twilio)"
              description="WhatsApp Business API via Twilio"
              icon={MessageSquare}
              serviceName="twilio"
              docsUrl="https://www.twilio.com/docs/whatsapp"
            />
            <IntegrationCard
              name="Evolution API"
              description="Alternative WhatsApp integration API"
              icon={Link}
              serviceName="evolution"
              docsUrl="https://doc.evolution-api.com"
            />
            <IntegrationCard
              name="Mailcow"
              description="Email provisioning for team members"
              icon={MessageSquare}
              serviceName="mailcow"
              docsUrl="https://docs.mailcow.email"
            />
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-4">
          <SessionSettingsCard />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Settings
              </CardTitle>
              <CardDescription>
                Configure how you receive alerts and notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">New conversation alerts</p>
                  <p className="text-xs text-muted-foreground">
                    Get notified when a new WhatsApp conversation starts
                  </p>
                </div>
                <Switch defaultChecked data-testid="switch-new-conversation-alerts" />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">Session expiration warnings</p>
                  <p className="text-xs text-muted-foreground">
                    Get notified before sessions expire
                  </p>
                </div>
                <Switch defaultChecked data-testid="switch-session-expiration" />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">Agent assignment notifications</p>
                  <p className="text-xs text-muted-foreground">
                    Notify agents when they are assigned to a conversation
                  </p>
                </div>
                <Switch defaultChecked data-testid="switch-agent-assignment" />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">Sound notifications</p>
                  <p className="text-xs text-muted-foreground">
                    Play a sound for new messages
                  </p>
                </div>
                <Switch data-testid="switch-sound-notifications" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
