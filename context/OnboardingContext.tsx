import React, { createContext, useContext, useState, ReactNode } from 'react';

type UserType = 'graduate' | 'professional' | 'freelancer';

interface Experience {
  title: string;
  company: string;
  startYear?: number;
  endYear?: number;
  description?: string;
}

interface Education {
  degree: string;
  field: string;
  institution: string;
  graduationYear: string;
}

interface PersonalInfo {
  firstName: string;
  lastName: string;
  age?: string;
  gender?: string;
  location: {
    city: string;
    country: string;
  };
}

interface OnboardingState {
  step: number;
  userType: UserType | null;
  personalInfo: PersonalInfo | null;
  education: Education | null;
  experience: Experience[];
  industry: string;
  domain: string;
  hardSkills: string[];
  softSkills: string[];
  workPreference: 'remote' | 'hybrid' | 'onsite' | null;
  careerAspirations: string;
  personalityTraits: Record<string, string>;
}

interface OnboardingContextType {
  state: OnboardingState;
  setStep: (step: number) => void;
  setUserType: (type: UserType) => void;
  setPersonalInfo: (info: PersonalInfo) => void;
  setEducation: (education: Education) => void;
  setExperience: (experience: Experience[]) => void;
  setIndustry: (industry: string) => void;
  setDomain: (domain: string) => void;
  setHardSkills: (skills: string[]) => void;
  setSoftSkills: (skills: string[]) => void;
  setWorkPreference: (pref: 'remote' | 'hybrid' | 'onsite') => void;
  setAspirations: (aspirations: string) => void;
  setPersonalityTraits: (traits: Record<string, string>) => void;
}

const initialState: OnboardingState = {
  step: 1,
  userType: null,
  personalInfo: null,
  education: null,
  experience: [],
  industry: '',
  domain: '',
  hardSkills: [],
  softSkills: [],
  workPreference: null,
  careerAspirations: '',
  personalityTraits: {},
};

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};

export const OnboardingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<OnboardingState>(initialState);

  const setStep = (step: number) => {
    setState(prev => ({ ...prev, step }));
  };

  const setUserType = (userType: UserType) => {
    setState(prev => ({ ...prev, userType }));
  };

  const setPersonalInfo = (personalInfo: PersonalInfo) => {
    setState(prev => ({ ...prev, personalInfo }));
  };

  const setEducation = (education: Education) => {
    setState(prev => ({ ...prev, education }));
  };

  const setExperience = (experience: Experience[]) => {
    setState(prev => ({ ...prev, experience }));
  };

  const setIndustry = (industry: string) => {
    setState(prev => ({ ...prev, industry }));
  };

  const setDomain = (domain: string) => {
    setState(prev => ({ ...prev, domain }));
  };

  const setHardSkills = (hardSkills: string[]) => {
    setState(prev => ({ ...prev, hardSkills }));
  };

  const setSoftSkills = (softSkills: string[]) => {
    setState(prev => ({ ...prev, softSkills }));
  };

  const setWorkPreference = (workPreference: 'remote' | 'hybrid' | 'onsite') => {
    setState(prev => ({ ...prev, workPreference }));
  };

  const setAspirations = (careerAspirations: string) => {
    setState(prev => ({ ...prev, careerAspirations }));
  };

  const setPersonalityTraits = (personalityTraits: Record<string, string>) => {
    setState(prev => ({ ...prev, personalityTraits }));
  };

  return (
    <OnboardingContext.Provider
      value={{
        state,
        setStep,
        setUserType,
        setPersonalInfo,
        setEducation,
        setExperience,
        setIndustry,
        setDomain,
        setHardSkills,
        setSoftSkills,
        setWorkPreference,
        setAspirations,
        setPersonalityTraits,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};