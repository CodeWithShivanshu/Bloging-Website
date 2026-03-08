import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Ban, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function AdminUsers() {
  const queryClient = useQueryClient();

  const { data: users } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const toggleBlock = useMutation({
    mutationFn: async ({ userId, blocked }: { userId: string; blocked: boolean }) => {
      const { error } = await supabase.from("profiles").update({ is_blocked: !blocked }).eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("User updated");
    },
  });

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold">User Management</h1>
      <div className="space-y-3">
        {users?.map((u) => (
          <div key={u.id} className="glass flex items-center justify-between rounded-xl p-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-secondary text-sm">
                  {(u.display_name || "U").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{u.display_name || "Unknown"}</p>
                <p className="text-xs text-muted-foreground">
                  Joined {new Date(u.created_at).toLocaleDateString()}
                  {u.is_blocked && <span className="ml-2 text-destructive">· Blocked</span>}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleBlock.mutate({ userId: u.user_id, blocked: u.is_blocked ?? false })}
              className="gap-2"
            >
              {u.is_blocked ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
              {u.is_blocked ? "Unblock" : "Block"}
            </Button>
          </div>
        ))}
        {(!users || users.length === 0) && (
          <p className="py-12 text-center text-muted-foreground">No users yet.</p>
        )}
      </div>
    </div>
  );
}
