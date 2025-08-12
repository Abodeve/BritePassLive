import { useState, useCallback, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Skill {
  skill: string;
  type: 'hard' | 'soft';
}

interface Experience {
  title: string;
  company: string;
  startYear?: number;
  endYear?: number;
  description?: string;
}

interface Profile {
  id: string;
  userType: string;
  firstName: string;
  lastName: string;
  email: string;
  age?: string;
  gender?: string;
  city: string;
  country: string;
  degreeType: string;
  fieldOfStudy: string;
  institution: string;
  graduationYear: string;
  industry: string;
  domain: any;
  workPreference: 'remote' | 'hybrid' | 'onsite';
  careerAspirations: string;
  avatarUrl?: string;
  level: string;
  value_search_count: number;
  experiences: Experience[];
  skills: Skill[];
  personalityTraits: string[];
  accentColour?: string;
  notification_settings?: any;
  subscription_portal_url?: string;
  subscription_renewal_date?: string;
  premium_insight_count?: number;
  premium_insight_date?: string;
}

interface ProfileState {
  data: Profile | null;
  error: Error | null;
  isLoading: boolean;
  isRefreshing: boolean;
}

export function useProfile() {
  const [state, setState] = useState<ProfileState>({
    data: null,
    error: null,
    isLoading: false,
    isRefreshing: false,
  });

  const profileCache = useRef<Profile | null>(null);
  const lastUpdated = useRef<number>(0);

  const verifyProfileData = useCallback(async (
    profileId: string,
    expectedData: Partial<Profile>,
    attempt = 1
  ): Promise<Profile | null> => {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profileId)
        .maybeSingle();

      if (profileError || !profileData) return null;

      const [experiences, skills, traits] = await Promise.all([
        supabase.from('profile_experiences').select('*').eq('profile_id', profileId).order('created_at', { ascending: false }),
        supabase.from('profile_skills').select('skill, type').eq('profile_id', profileId),
        supabase.from('profile_personality_traits').select('trait_key, trait_value').eq('profile_id', profileId),
      ]).then(([exp, sk, tr]) => [exp.data || [], sk.data || [], tr.data || []]);

      const domainValue = (() => {
        try {
          const parsed = JSON.parse(profileData.domain);
          return parsed;
        } catch {
          return profileData.domain;
        }
      })();

      return {
        id: profileData.id,
        userType: profileData.user_type,
        firstName: profileData.first_name,
        lastName: profileData.last_name || '',
        email: profileData.email,
        age: profileData.age,
        gender: profileData.gender,
        city: profileData.city,
        country: profileData.country,
        degreeType: profileData.degree_type,
        fieldOfStudy: profileData.field_of_study,
        institution: profileData.institution,
        graduationYear: profileData.graduation_year,
        industry: profileData.industry,
        domain: domainValue,
        workPreference: profileData.work_preference,
        careerAspirations: profileData.career_aspirations,
        avatarUrl: profileData.avatar_url,
        level: profileData.level,
        value_search_count: profileData.value_search_count,
        experiences: experiences.map(exp => ({
          title: exp.title,
          company: exp.company,
          startYear: exp.start_year,
          endYear: exp.end_year,
          description: exp.description,
        })),
        skills: skills.map(skill => ({ skill: skill.skill, type: skill.type })),
        personalityTraits: traits.map(trait => trait.trait_value),
        accentColour: profileData.accent_colour,
        notification_settings: profileData.notification_settings,
        subscription_portal_url: profileData.subscription_portal_url,
        subscription_renewal_date: profileData.subscription_renewal_date,
        premium_insight_count: profileData.premium_insight_count || 0,
        premium_insight_date: profileData.premium_insight_date || null
      };
    } catch (error) {
      return null;
    }
  }, []);

  const getProfile = useCallback(async (profileId: string, forceReload = false): Promise<Profile | null> => {
    try {
      const now = Date.now();
      const recentlyUpdated = (now - lastUpdated.current) < 1000;
      const expectedData = (!forceReload && !recentlyUpdated) ? (profileCache.current || {}) : {};
      const profile = await verifyProfileData(profileId, expectedData);

      if (profile) {
        profileCache.current = profile;
        setState({ data: profile, error: null, isLoading: false, isRefreshing: false });
        return profile;
      }

      setState({ data: null, error: null, isLoading: false, isRefreshing: false });
      return null;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error : new Error('Unknown error'),
        isLoading: false,
        isRefreshing: false,
      }));
      return null;
    }
  }, [verifyProfileData]);

  const refreshProfile = useCallback(async (): Promise<Profile | null> => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (!user) return null;
    setState(prev => ({ ...prev, isRefreshing: true }));
    return await getProfile(user.id, true);
  }, [getProfile]);

  const saveProfile = useCallback(async (profileData: Omit<Profile, 'id'>): Promise<string | null> => {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return null;

    await supabase.from('profiles').upsert({
      id: user.id,
      user_type: profileData.userType,
      first_name: profileData.firstName,
      last_name: profileData.lastName,
      age: profileData.age,
      gender: profileData.gender,
      city: profileData.city,
      country: profileData.country,
      degree_type: profileData.degreeType,
      field_of_study: profileData.fieldOfStudy,
      institution: profileData.institution,
      graduation_year: profileData.graduationYear,
      industry: profileData.industry,
      domain: profileData.domain,
      work_preference: profileData.workPreference,
      career_aspirations: profileData.careerAspirations,
      avatar_url: profileData.avatarUrl,
      level: profileData.level,
      value_search_count: profileData.value_search_count,
      accent_colour: profileData.accentColour,
      notification_settings: profileData.notification_settings,
      subscription_portal_url: profileData.subscription_portal_url,
      subscription_renewal_date: profileData.subscription_renewal_date,
      premium_insight_count: profileData.premium_insight_count,
      premium_insight_date: profileData.premium_insight_date
    }, { onConflict: 'id' });

    await supabase.from('profile_skills').delete().eq('profile_id', user.id);
    if (profileData.skills?.length > 0) {
      const skillsPayload = profileData.skills.map(s => ({
        profile_id: user.id,
        skill: s.skill,
        type: s.type,
      }));
      await supabase.from('profile_skills').insert(skillsPayload);
    }

    await supabase.from('profile_experiences').delete().eq('profile_id', user.id);
    if (profileData.experiences?.length > 0) {
      const experiencePayload = profileData.experiences.map(exp => ({
        profile_id: user.id,
        title: exp.title,
        company: exp.company,
        start_year: exp.startYear,
        end_year: exp.endYear,
        description: exp.description,
      }));
      await supabase.from('profile_experiences').insert(experiencePayload);
    }

    await supabase.from('profile_personality_traits').delete().eq('profile_id', user.id);
    if (profileData.personalityTraits?.length > 0) {
      const traitsPayload = profileData.personalityTraits.map(trait => ({
        profile_id: user.id,
        trait_key: trait.toLowerCase().replace(/\s+/g, '_'),
        trait_value: trait,
      }));
      await supabase.from('profile_personality_traits').insert(traitsPayload);
    }

    const updatedProfile = await verifyProfileData(user.id, profileData);
    if (updatedProfile) {
      profileCache.current = updatedProfile;
      setState(prev => ({ ...prev, data: updatedProfile }));
    }

    return user.id;
  }, [verifyProfileData]);

  useEffect(() => {
    const load = async () => {
      setState(prev => ({ ...prev, isLoading: true }));
      const { data: { user }, error } = await supabase.auth.getUser();
      if (user?.id) {
        await getProfile(user.id, true);
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };
    load();
  }, [getProfile]);

  useEffect(() => {
    let subscription: any;
    const subscribeToProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.id) return;
      subscription = supabase
        .channel('realtime:profiles')
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`,
        }, payload => {
          console.log('🔄 Profile update received:', payload);
          getProfile(user.id, true);
        })
        .subscribe();
    };
    subscribeToProfile();
    return () => {
      if (subscription) supabase.removeChannel(subscription);
    };
  }, [getProfile]);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user?.id) {
        console.log('🔁 Session change detected — reloading profile');
        getProfile(session.user.id, true);
      }
    });
    return () => {
      listener?.subscription.unsubscribe();
    };
  }, [getProfile]);

  return {
    profile: state.data,
    isLoading: state.isLoading,
    isRefreshing: state.isRefreshing,
    error: state.error,
    getProfile,
    refreshProfile,
    saveProfile,
  };
}