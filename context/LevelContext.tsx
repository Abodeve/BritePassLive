import React, { createContext, useContext, useState, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Level } from '../lib/types';
import { useProfile } from '../hooks/useProfile';
import { supabase } from '../lib/supabase';

interface LevelContextType {
  level: Level;
  valueSearchCount: number;
  updateLevel: (newLevel: Level) => Promise<void>;
  incrementValueSearchCount: () => Promise<void>;
}

const LevelContext = createContext<LevelContextType | undefined>(undefined);

export function useLevel() {
  const context = useContext(LevelContext);
  if (!context) {
    throw new Error('useLevel must be used within a LevelProvider');
  }
  return context;
}

export function LevelProvider({ children }: { children: React.ReactNode }) {
  const { profile, saveProfile, getProfile, isLoading } = useProfile();
  const [level, setLevel] = useState<Level>('free');
  const [valueSearchCount, setValueSearchCount] = useState(0);

  // Consolidated effect for level + search count
  useEffect(() => {
    if (!isLoading && profile) {
      console.log('🔄 Setting state from profile:', profile);

      if (profile.level) {
        setLevel(profile.level as Level);
      }

      setValueSearchCount(
  typeof profile.value_search_count === 'number'
    ? profile.value_search_count
    : 0
);
    } else if (!isLoading && !profile) {
      console.warn("⚠️ Profile still null after loading");
    }
  }, [isLoading, profile]);

 const updateLevel = async (newLevel: Level) => {
  console.log("🔥 updateLevel called with:", newLevel);

  // Get the freshest profile at runtime
  const { data: { user } } = await supabase.auth.getUser();
  const freshProfile = await getProfile(user.id, true);

  if (!freshProfile) {
    console.warn("❌ No profile available – exiting updateLevel");
    return;
  }

  const updatedProfile = {
    ...freshProfile,
    level: newLevel,
  };

  console.log("📝 Saving updated profile:", updatedProfile);
  const result = await saveProfile(updatedProfile);

  if (!result) {
    throw new Error('Failed to save profile');
  }

  console.log("✅ Profile saved successfully");
  setLevel(newLevel);

  await getProfile(freshProfile.id, true);
  console.log("✅ Profile refreshed");
};

 const incrementValueSearchCount = async () => {
  if (!profile) return;

  try {
    const { error } = await supabase.rpc('increment_value_search', {
      user_id: profile.id,
    });

    if (error) throw error;

    console.log('✅ RPC incremented count');

    // Fetch fresh profile (optional, but safest)
    const updated = await getProfile(profile.id, true);
    if (updated?.value_search_count !== undefined) {
      setValueSearchCount(updated.value_search_count);
      console.log(`📈 Updated count in context: ${updated.value_search_count}`);
    }
  } catch (err) {
    console.error('❌ Failed to increment value search count:', err);
  }
};
  
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#22D3EE" />
      </View>
    );
  }

  return (
    <LevelContext.Provider
      value={{
        level,
        valueSearchCount,
        updateLevel,
        incrementValueSearchCount,
      }}
    >
      {children}
    </LevelContext.Provider>
  );
}