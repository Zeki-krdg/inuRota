import { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

interface AuthValue {
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthValue | null>(null);

// Oturum kapisi (Hafta 9): getSession + onAuthStateChange + unsubscribe
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // 1) Acilista mevcut oturumu oku
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
      })
      .finally(() => setLoading(false));

    // 2) Sonraki degisiklikleri dinle (giris, cikis, token yenileme)
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    // 3) Kalkarken dinlemeyi birak
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  // Yonetici mi? Karar veritabaninda (is_admin fonksiyonu + RLS) verilir;
  // buradaki bilgi yalnizca butonlari gostermek icindir.
  useEffect(() => {
    if (userId === null) {
      setIsAdmin(false);
      return;
    }
    supabase.rpc('is_admin').then(({ data, error }) => {
      setIsAdmin(!error && data === true);
    });
  }, [userId]);

  return <AuthContext.Provider value={{ session, loading, isAdmin }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (ctx === null) {
    throw new Error('useAuth, AuthProvider icinde kullanilmali');
  }
  return ctx;
}
