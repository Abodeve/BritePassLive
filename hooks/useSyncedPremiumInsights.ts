import { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import { PremiumInsights } from '../context/PremiumInsightsContext';

export const useSyncedPremiumInsights = (userId: string | null) => {
  const [premiumInsights, setPremiumInsights] = useState<PremiumInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const loadInsights = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 [useSyncedPremiumInsights] Loading insights for userId:', userId);

      if (!userId) {
        console.log('⚠️ No userId provided, skipping fetch');
        setLoading(false);
        return;
      }

      // Load from AsyncStorage first
      const stored = await AsyncStorage.getItem('premiumInsights');
      if (stored) {
        const parsed = JSON.parse(stored);
        console.log('📦 Loaded from AsyncStorage:', parsed);
        setPremiumInsights(parsed);
      }

      // Fetch from Supabase
      const { data, error } = await supabase
        .from('premium_insights')
        .select('insights')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('❌ Supabase fetch error:', error);
      } else if (data?.insights) {
        console.log('🌐 Fetched from Supabase:', data.insights);
        setPremiumInsights(data.insights);
        await AsyncStorage.setItem('premiumInsights', JSON.stringify(data.insights));
      } else {
        console.log('📭 No insights found in Supabase');
      }

    } catch (err) {
      console.error('❌ Failed to load insights:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  const saveInsights = async (insights: PremiumInsights | null) => {
    if (!insights || !insights.introduction) {
      console.warn('⛔ Cannot save empty insights');
      showToast('Cannot save empty insights', 'warning');
      return;
    }

    if (!userId) {
      console.warn('⛔ Cannot save insights without userId');
      showToast('Cannot save insights without user ID', 'warning');
      return;
    }

    try {
      console.log('💾 Saving insights:', userId, insights);
      await AsyncStorage.setItem('premiumInsights', JSON.stringify(insights));

      const { error } = await supabase
        .from('premium_insights')
        .upsert({ user_id: userId, insights });

      if (error) {
        console.error('❌ Supabase save error:', error);
        showToast('Failed to save insights to server', 'error');
      } else {
        console.log('✅ Insights saved to Supabase');
        setPremiumInsights(insights);
      }

    } catch (err) {
      console.error('❌ Save error:', err);
      showToast('Failed to save insights', 'error');
    }
  };

  return {
    premiumInsights,
    setPremiumInsights,
    saveInsights,
    refreshInsights: loadInsights,
    loading,
  };
};