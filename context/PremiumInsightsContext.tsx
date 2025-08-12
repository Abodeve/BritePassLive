import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define the types for our premium insights data
export interface SalaryEstimate {
  min: number;
  max: number;
  median: number;
  rationale: string;
}

export interface CareerDirectionAdvice {
  current_position: string;
  next_recommended_move: string;
  why: string;
}

export interface Course {
  course_name: string;
  provider: string;
  link: string;
  duration: string;
  reason: string;
  thumbnail?: string;
}

export interface SkillsGapAnalysis {
  missing_skills: string[];
  why: string;
}

export interface PersonalDevelopmentSuggestion {
  suggestion: string;
}

export interface PremiumInsights {
  introduction: string;
  salary_estimate: SalaryEstimate;
  career_direction_advice: CareerDirectionAdvice;
  recommended_courses: Course[];
  skills_gap_analysis: SkillsGapAnalysis;
  market_trends: string[];
  personal_development_suggestion: PersonalDevelopmentSuggestion;
  currencyCode: string;
  alternate_paths?: Array<{
    title: string;
    onet_code: string;
    matching_skills: string[];
    rationale: string;
  }>;
}

interface PremiumInsightsContextType {
  premiumInsights: PremiumInsights | null;
  setPremiumInsights: (insights: PremiumInsights | null) => void;
  hasPremiumInsights: boolean;
  clearPremiumInsights: () => void;
}

const PremiumInsightsContext = createContext<PremiumInsightsContextType | undefined>(undefined);

export const usePremiumInsights = () => {
  const context = useContext(PremiumInsightsContext);
  if (!context) {
    throw new Error('usePremiumInsights must be used within a PremiumInsightsProvider');
  }
  return context;
};

interface PremiumInsightsProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = 'premium_insights_data';

export const PremiumInsightsProvider: React.FC<PremiumInsightsProviderProps> = ({ children }) => {
  const [premiumInsights, setPremiumInsightsState] = useState<PremiumInsights | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved insights from storage on mount
  useEffect(() => {
    const loadSavedInsights = async () => {
      try {
        const savedInsights = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedInsights) {
          setPremiumInsightsState(JSON.parse(savedInsights));
        }
      } catch (error) {
        console.error('Failed to load premium insights:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSavedInsights();
  }, []);

  // Save insights to storage whenever they change
  const setPremiumInsights = async (insights: PremiumInsights | null) => {
    try {
      if (insights) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(insights));
      } else {
        await AsyncStorage.removeItem(STORAGE_KEY);
      }
      setPremiumInsightsState(insights);
    } catch (error) {
      console.error('Failed to save premium insights:', error);
    }
  };

  const clearPremiumInsights = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setPremiumInsightsState(null);
    } catch (error) {
      console.error('Failed to clear premium insights:', error);
    }
  };

  return (
    <PremiumInsightsContext.Provider
      value={{
        premiumInsights,
        setPremiumInsights,
        hasPremiumInsights: !!premiumInsights,
        clearPremiumInsights,
      }}
    >
      {!isLoading && children}
    </PremiumInsightsContext.Provider>
  );
};