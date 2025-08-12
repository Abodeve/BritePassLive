import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import debounce from 'lodash/debounce';

interface Country {
  name: string;
  code: string;
}

interface City {
  name: string;
}

export function useGeoData() {
  const [isLoadingCountries, setIsLoadingCountries] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  const fetchInitialCountries = async () => {
    setIsLoadingCountries(true);
    try {
      const { data, error } = await supabase
        .from('countries')
        .select('code, name')
        .order('name', { ascending: true })

      if (error) throw error;

      return data.map(country => ({
        label: country.name,
        value: country.code,
      }));
    } catch (error) {
      console.error('Error fetching initial countries:', error);
      return [];
    } finally {
      setIsLoadingCountries(false);
    }
  };

  const searchCountries = async (query: string) => {
    setIsLoadingCountries(true);
    try {
      const { data, error } = await supabase
        .from('countries')
        .select('code, name')
        .ilike('name', `%${query}%`)
        .order('name', { ascending: true });

      if (error) throw error;

      return data.map(country => ({
        label: country.name,
        value: country.code,
      }));
    } catch (error) {
      console.error('Error searching countries:', error);
      return [];
    } finally {
      setIsLoadingCountries(false);
    }
  };

  const debouncedSearchCountries = useCallback(
    debounce(searchCountries, 300),
    []
  );

  const fetchCities = async (countryCode: string) => {
  const { data, error } = await supabase
    .from('cities')
    .select('name')
    .eq('country_code', countryCode)
    .order('name', { ascending: true });

  if (error) {
    console.error('Error loading cities:', error);
    return [];
  }

  return data.map(city => ({
    label: city.name,
    value: city.name, // use city name as both label and value
  }));
};
  
  const debouncedSearchCities = useCallback(
    debounce((countryCode: string, query: string) => fetchCities(countryCode, query), 300),
    []
  );

  return {
    fetchInitialCountries,
    searchCountries: debouncedSearchCountries,
    fetchCities,
    searchCities: debouncedSearchCities,
    isLoadingCountries,
    isLoadingCities,
  };
}