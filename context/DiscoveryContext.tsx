import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { matchArchetype, ArchetypeMatch } from '../lib/tagMatcher';

export interface DiscoveryData {
  personalityTraits: string[];
  motivators: string[];
  energyStyle: string[];
  desiredImpact: string[];
  interestAreas: string[];
}

interface DiscoveryContextType {
  discoveryData: DiscoveryData;
  updateDiscoveryData: (key: keyof DiscoveryData, values: string[]) => void;
  resetDiscovery: () => void;
  generateArchetype: () => ArchetypeMatch;
  isLoading: boolean;
}

const initialDiscoveryData: DiscoveryData = {
  personalityTraits: [],
  motivators: [],
  energyStyle: [],
  desiredImpact: [],
  interestAreas: [],
};

const DiscoveryContext = createContext<DiscoveryContextType | undefined>(undefined);

const STORAGE_KEY = 'discovery_data';

export function useDiscoveryContext() {
  const context = useContext(DiscoveryContext);
  if (!context) {
    throw new Error('useDiscoveryContext must be used within a DiscoveryProvider');
  }
  return context;
}

interface DiscoveryProviderProps {
  children: ReactNode;
}

export function DiscoveryProvider({ children }: DiscoveryProviderProps) {
  const [discoveryData, setDiscoveryData] = useState<DiscoveryData>(initialDiscoveryData);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved data on mount
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedData = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedData) {
          const parsedData = JSON.parse(savedData);
          setDiscoveryData(parsedData);
          console.log('🔄 Loaded discovery data from storage:', parsedData);
        }
      } catch (error) {
        console.error('❌ Failed to load discovery data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSavedData();
  }, []);

  // Save data whenever it changes
  const saveData = async (data: DiscoveryData) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      console.log('💾 Saved discovery data to storage:', data);
    } catch (error) {
      console.error('❌ Failed to save discovery data:', error);
    }
  };

  const updateDiscoveryData = (key: keyof DiscoveryData, values: string[]) => {
    const newData = {
      ...discoveryData,
      [key]: values,
    };
    setDiscoveryData(newData);
    saveData(newData);
    console.log(`🔄 Updated ${key}:`, values);
  };

  const resetDiscovery = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setDiscoveryData(initialDiscoveryData);
      console.log('🔄 Reset discovery data');
    } catch (error) {
      console.error('❌ Failed to reset discovery data:', error);
    }
  };

  const generateArchetype = (): ArchetypeMatch => {
    // Combine all selected tags from all categories
    const allTags = [
      ...discoveryData.personalityTraits,
      ...discoveryData.motivators,
      ...discoveryData.energyStyle,
      ...discoveryData.desiredImpact,
      ...discoveryData.interestAreas,
    ];

    console.log('🎯 Generating archetype with tags:', allTags);
    const archetype = matchArchetype(allTags);
    console.log('✨ Generated archetype:', archetype);
    
    return archetype;
  };

  return (
    <DiscoveryContext.Provider
      value={{
        discoveryData,
        updateDiscoveryData,
        resetDiscovery,
        generateArchetype,
        isLoading,
      }}
    >
      {children}
    </DiscoveryContext.Provider>
  );
}