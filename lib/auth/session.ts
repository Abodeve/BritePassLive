import { supabase } from '../supabase';

export const refreshSession = async () => {
  const { data, error } = await supabase.auth.refreshSession();
  if (error) {
    console.error('🔁 refreshSession failed:', error.message);
    return false;
  }
  console.log('✅ Session refreshed');
  return true;
};

export const recoverSession = async () => {
  try {
    const raw = localStorage.getItem('supabase.auth.token');
    if (!raw) return false;

    const parsed = JSON.parse(raw);
    if (parsed?.currentSession?.access_token) {
      const { data, error } = await supabase.auth.setSession({
        access_token: parsed.currentSession.access_token,
        refresh_token: parsed.currentSession.refresh_token,
      });

      if (data.session) {
        console.log('✅ Session recovered from storage');
        return true;
      }
    }
    return false;
  } catch (e) {
    console.error('❌ Session recovery failed:', e);
    return false;
  }
};

export const setupSessionPersistence = () => {
  supabase.auth.onAuthStateChange((event, session) => {
    console.log('🔄 Auth change:', event);
    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      console.log('✅ Session updated');
      // Navigation should be handled by individual sign-in components
      // not by the global auth state listener
    }
    if (event === 'SIGNED_OUT') {
      console.log('👋 User signed out');
    }
  });

  supabase.auth.getSession().then(async ({ data }) => {
    if (data.session) {
      console.log('✅ Session found on load, refreshing');
      await refreshSession();
    } else {
      console.warn('⚠️ No session found on load');
    }
  });
};