"use client";

import Link from "next/link";
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw, User } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useExpenseStore } from "@/store/useExpenseStore";
import { pullUserData, pushUserData } from "@/lib/supabase/sync";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function UserMenu() {
  const user = useAuthStore((s) => s.user);
  const cloudEnabled = useAuthStore((s) => s.cloudEnabled);
  const lastSyncAt = useAuthStore((s) => s.lastSyncAt);
  const setLastSyncAt = useAuthStore((s) => s.setLastSyncAt);
  const signOut = useAuthStore((s) => s.signOut);
  const exportSnapshot = useExpenseStore((s) => s.exportSnapshot);
  const importSnapshot = useExpenseStore((s) => s.importSnapshot);
  const [syncing, setSyncing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handlePush = async () => {
    if (!user || user.provider !== "supabase") return;
    setSyncing(true);
    setMsg(null);
    const snap = exportSnapshot();
    const { error } = await pushUserData(user.id, {
      expenses: snap.expenses,
      budget: snap.budget,
      goals: snap.goals,
      settings: snap.settings,
    });
    setSyncing(false);
    if (error) setMsg(error);
    else {
      const t = new Date().toISOString();
      setLastSyncAt(t);
      setMsg("Synced to cloud");
    }
  };

  const handlePull = async () => {
    if (!user || user.provider !== "supabase") return;
    setSyncing(true);
    setMsg(null);
    const { data, error } = await pullUserData(user.id);
    setSyncing(false);
    if (error) {
      setMsg(error);
      return;
    }
    if (!data) {
      setMsg("No cloud data yet — push first");
      return;
    }
    importSnapshot(data);
    setLastSyncAt(new Date().toISOString());
    setMsg("Pulled from cloud");
  };

  if (!user) {
    return (
      <Link
        href="/auth"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <LogIn className="h-4 w-4" />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      {user.provider === "supabase" && cloudEnabled && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            title="Push to cloud"
            disabled={syncing}
            onClick={handlePush}
            aria-label="Sync push"
          >
            <Cloud className={`h-4 w-4 ${syncing ? "animate-pulse" : ""}`} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            title="Pull from cloud"
            disabled={syncing}
            onClick={handlePull}
            aria-label="Sync pull"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
          </Button>
        </>
      )}
      {user.provider === "local" && (
        <Badge variant="secondary" className="hidden sm:inline-flex gap-1">
          <CloudOff className="h-3 w-3" />
          Local
        </Badge>
      )}
      <div className="hidden md:flex flex-col items-end leading-tight mr-1">
        <span className="text-xs font-medium max-w-[120px] truncate flex items-center gap-1">
          <User className="h-3 w-3" />
          {user.name ?? user.email}
        </span>
        {lastSyncAt && (
          <span className="text-[10px] text-muted-foreground">
            Synced {new Date(lastSyncAt).toLocaleTimeString()}
          </span>
        )}
        {msg && (
          <span className="text-[10px] text-muted-foreground max-w-[140px] truncate">
            {msg}
          </span>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => signOut()}
        aria-label="Sign out"
        title="Sign out"
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}
