import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AnalysisRecord, User } from "../lib/types";
import { FREE_WEEKLY_LIMIT, TRIAL_LIMIT } from "../lib/types";
import {
  loadHistory,
  loadUser,
  saveAccount,
  saveHistory,
  saveUser,
  scansThisWeek,
} from "../lib/storage";

interface QuotaInfo {
  /** null = unlimited */
  remaining: number | null;
  limitLabel: string;
  blocked: boolean;
}

interface AppContextValue {
  user: User | null;
  setUser: (u: User | null) => void;
  history: AnalysisRecord[];
  addRecord: (r: AnalysisRecord) => void;
  updateRecord: (id: string, update: (r: AnalysisRecord) => AnalysisRecord) => void;
  quota: QuotaInfo;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => loadUser());
  const [history, setHistory] = useState<AnalysisRecord[]>(() => loadHistory());

  const setUser = useCallback((u: User | null) => {
    setUserState(u);
    saveUser(u);
    // Remember the account so a returning user can log back in after logout.
    if (u) saveAccount(u);
  }, []);

  const addRecord = useCallback(
    (r: AnalysisRecord) => {
      setHistory((prev) => {
        const next = [r, ...prev];
        saveHistory(next);
        return next;
      });
      // Consumer top-up: once the free weekly allowance is used up, each
      // further analysis draws from the purchased lifetime credits.
      setUserState((u) => {
        if (!u || u.plan !== "consumer") return u;
        if (scansThisWeek(history) < FREE_WEEKLY_LIMIT) return u;
        const updated = { ...u, bonusUsed: (u.bonusUsed ?? 0) + 1 };
        saveUser(updated);
        saveAccount(updated);
        return updated;
      });
    },
    [history]
  );

  const updateRecord = useCallback(
    (id: string, update: (r: AnalysisRecord) => AnalysisRecord) => {
      setHistory((prev) => {
        const next = prev.map((r) => (r.id === id ? update(r) : r));
        saveHistory(next);
        return next;
      });
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
    setHistory([]);
    saveHistory([]);
  }, [setUser]);

  const quota = useMemo<QuotaInfo>(() => {
    if (!user) return { remaining: 0, limitLabel: "", blocked: true };
    if (user.plan === "trial") {
      const remaining = Math.max(0, TRIAL_LIMIT - history.length);
      return {
        remaining,
        limitLabel: `ทดลองฟรี ${TRIAL_LIMIT} ลูก`,
        blocked: remaining <= 0,
      };
    }
    if (user.plan === "consumer") {
      const used = scansThisWeek(history);
      const weeklyRemaining = Math.max(0, FREE_WEEKLY_LIMIT - used);
      const bonusRemaining = Math.max(0, (user.bonusQuota ?? 0) - (user.bonusUsed ?? 0));
      const remaining = weeklyRemaining + bonusRemaining;
      return {
        remaining,
        limitLabel: `ฟรี ${FREE_WEEKLY_LIMIT} ลูก/สัปดาห์`,
        blocked: remaining <= 0,
      };
    }
    return { remaining: null, limitLabel: "ไม่จำกัดจำนวน", blocked: false };
  }, [user, history]);

  const value = useMemo(
    () => ({ user, setUser, history, addRecord, updateRecord, quota, logout }),
    [user, setUser, history, addRecord, updateRecord, quota, logout]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
