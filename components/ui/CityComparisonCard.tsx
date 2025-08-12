import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { MapPin, Building, DollarSign, TrendingUp, ArrowRight } from 'lucide-react-native';
import { useThemeContext } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabase';
import GlassCard from './GlassCard';
import Dropdown from './Dropdown';
import Tooltip from './Tooltip';
import GradientButton from './GradientButton';

// Import country and city data
import countriesData from '../../data/countries.json';
import citiesData from '../../data/cities.json';

interface CityComparisonCardProps {
  monthlyIncome: number;
  monthlyExpenses: number;
  currentCity: string;
  currentCountry: string;
  isPremium: boolean;
}

interface CityInsights {
  location: string;
  averageSalary: number;
  costOfLiving: number;
  disposableIncome: number;
  summary: string;
  lifestyleZone: string;
  cityVibe: string;
  comparison: {
    current: {
      income: number;
      expenses: number;
      disposable: number;
    };
    new: {
      income: number;
      expenses: number;
      disposable: number;
    };
  };
}

const CityComparisonCard: React.FC<CityComparisonCardProps> = ({
  monthlyIncome,
  monthlyExpenses,
  currentCity,
  currentCountry,
  isPremium,
}) => {
  const { theme } = useThemeContext();
  const toast = useToast();
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [countryOptions, setCountryOptions] = useState<{ label: string; value: string }[]>([]);
  const [cityOptions, setCityOptions] = useState<{ label: string; value: string }[]>([]);
  const [insights, setInsights] = useState<CityInsights | null>(null);

  // Animation values
  const barWidth = useSharedValue(0);
  const compareBarWidth = useSharedValue(0);

  useEffect(() => {
    // Load countries
    const countries = countriesData.countries.map(country => ({
      label: country.name,
      value: country.code,
    }));
    setCountryOptions(countries);
  }, []);

  // Load cities when country changes
  const handleCountryChange = (countryCode: string) => {
    setSelectedCountry(countryCode);
    setSelectedCity('');
    
    const country = countriesData.countries.find(c => c.code === countryCode);
    if (country) {
      const cities = citiesData[countryCode as keyof typeof citiesData] || [];
      setCityOptions(cities.map(city => ({
        label: city,
        value: city,
      })));
    } else {
      setCityOptions([]);
    }
  };

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
  };

  const handleCompare = async () => {
    if (!selectedCountry || !selectedCity) {
      toast.showToast('Please select both country and city', 'warning');
      return;
    }

    if (!isPremium) {
      toast.showToast('Upgrade to Premium to access this feature', 'info');
      return;
    }

    setLoading(true);
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) {
        throw new Error('Authentication required');
      }

      const countryName = countryOptions.find(c => c.value === selectedCountry)?.label || '';
      
      const apiUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/life-designer-city-switch`;
      
      const payload = {
        profile: {
          domain: "Software Development", // This would come from the user's profile
          location: `${currentCity}, ${currentCountry}`,
        },
        lifestyle: {
          monthlyIncome,
          monthlyExpenses,
        },
        targetCity: {
          country: countryName,
          city: selectedCity,
        },
      };

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setInsights(data);
      
      // Animate bars
      const currentRatio = data.comparison.current.income > 0 
        ? Math.min(data.comparison.current.expenses / data.comparison.current.income, 1) 
        : 0;
      
      const newRatio = data.comparison.new.income > 0 
        ? Math.min(data.comparison.new.expenses / data.comparison.new.income, 1) 
        : 0;
      
      barWidth.value = withTiming(currentRatio, { duration: 1000 });
      compareBarWidth.value = withTiming(newRatio, { duration: 1000 });
      
    } catch (error) {
      console.error('Failed to fetch city insights:', error);
      toast.showToast('Failed to fetch city insights', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value * 100}%`,
  }));

  const compareBarStyle = useAnimatedStyle(() => ({
    width: `${compareBarWidth.value * 100}%`,
  }));

  const getZoneColor = (zone: string) => {
    switch (zone) {
      case 'Growth':
        return theme.colors.success;
      case 'Balanced':
        return theme.colors.gradientEnd;
      case 'Rebuilding':
        return theme.colors.warning;
      default:
        return theme.colors.textSecondary;
    }
  };

  return (
    <GlassCard style={styles.card}>
      <TouchableOpacity 
        style={styles.header} 
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <View style={styles.titleContainer}>
          <MapPin color={theme.colors.gradientEnd} size={24} />
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Explore a New Location
          </Text>
        </View>
        <ArrowRight 
          color={theme.colors.textSecondary} 
          size={20} 
          style={[
            styles.arrow,
            expanded && { transform: [{ rotate: '90deg' }] }
          ]} 
        />
      </TouchableOpacity>

      {expanded && (
        <Animated.View 
          entering={FadeIn.duration(300)}
          exiting={FadeOut.duration(200)}
          style={styles.content}
        >
          <Text style={[styles.helperText, { color: theme.colors.textSecondary }]}>
            Explore how your lifestyle would change if you moved to a different city.
          </Text>

          <View style={styles.inputSection}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
                Current Lifestyle
              </Text>
              <View style={styles.currentStats}>
                <View style={styles.statItem}>
                  <DollarSign color={theme.colors.success} size={16} />
                  <Text style={[styles.statText, { color: theme.colors.textSecondary }]}>
                    Income: {formatCurrency(monthlyIncome)}/mo
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Building color={theme.colors.warning} size={16} />
                  <Text style={[styles.statText, { color: theme.colors.textSecondary }]}>
                    Expenses: {formatCurrency(monthlyExpenses)}/mo
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
                Target Location
              </Text>
              <Dropdown
                label="Country"
                value={selectedCountry}
                options={countryOptions}
                onChange={handleCountryChange}
                placeholder="Select a country"
                searchable={true}
              />
              <Dropdown
                label="City"
                value={selectedCity}
                options={cityOptions}
                onChange={handleCityChange}
                placeholder={selectedCountry ? "Select a city" : "Select a country first"}
                disabled={!selectedCountry}
                searchable={true}
              />
            </View>

            <GradientButton
              title={loading ? "Analyzing..." : "Compare"}
              onPress={handleCompare}
              loading={loading}
              disabled={loading || !selectedCountry || !selectedCity}
              style={styles.compareButton}
            />
          </View>

          {insights && (
            <Animated.View 
              entering={FadeIn.duration(500)}
              style={styles.resultsSection}
            >
              <View style={styles.resultHeader}>
                <MapPin color={theme.colors.gradientEnd} size={20} />
                <Text style={[styles.resultTitle, { color: theme.colors.textPrimary }]}>
                  {insights.location}
                </Text>
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.statBlock}>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                    Avg Salary
                  </Text>
                  <Text style={[styles.statValue, { color: theme.colors.success }]}>
                    {formatCurrency(insights.averageSalary)}/mo
                  </Text>
                </View>

                <View style={styles.statBlock}>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                    Cost of Living
                  </Text>
                  <Text style={[styles.statValue, { color: theme.colors.warning }]}>
                    {formatCurrency(insights.costOfLiving)}/mo
                  </Text>
                </View>

                <View style={styles.statBlock}>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                    Disposable Income
                  </Text>
                  <Text style={[
                    styles.statValue, 
                    { color: insights.disposableIncome >= 0 ? theme.colors.success : theme.colors.error }
                  ]}>
                    {formatCurrency(insights.disposableIncome)}/mo
                  </Text>
                </View>

                <View style={styles.statBlock}>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                    Lifestyle Zone
                  </Text>
                  <Text style={[
                    styles.statValue, 
                    { color: getZoneColor(insights.lifestyleZone) }
                  ]}>
                    {insights.lifestyleZone}
                  </Text>
                </View>
              </View>

              <View style={styles.comparisonSection}>
                <Text style={[styles.comparisonTitle, { color: theme.colors.textPrimary }]}>
                  Lifestyle Comparison
                </Text>

                <View style={styles.barContainer}>
                  <Text style={[styles.barLabel, { color: theme.colors.textSecondary }]}>
                    Current
                  </Text>
                  <View style={[
                    styles.barBackground, 
                    { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }
                  ]}>
                    <Animated.View 
                      style={[
                        styles.barFill, 
                        barStyle,
                        { backgroundColor: theme.colors.warning }
                      ]} 
                    />
                    <View style={[
                      styles.barIncome,
                      { backgroundColor: theme.colors.success }
                    ]} />
                  </View>
                  <View style={styles.barValues}>
                    <Text style={[styles.barValueText, { color: theme.colors.success }]}>
                      {formatCurrency(insights.comparison.current.income)}
                    </Text>
                    <Text style={[styles.barValueText, { color: theme.colors.warning }]}>
                      {formatCurrency(insights.comparison.current.expenses)}
                    </Text>
                    <Text style={[
                      styles.barValueText, 
                      { 
                        color: insights.comparison.current.disposable >= 0 
                          ? theme.colors.success 
                          : theme.colors.error 
                      }
                    ]}>
                      {formatCurrency(insights.comparison.current.disposable)}
                    </Text>
                  </View>
                </View>

                <View style={styles.barContainer}>
                  <Text style={[styles.barLabel, { color: theme.colors.textSecondary }]}>
                    {insights.location}
                  </Text>
                  <View style={[
                    styles.barBackground, 
                    { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }
                  ]}>
                    <Animated.View 
                      style={[
                        styles.barFill, 
                        compareBarStyle,
                        { backgroundColor: theme.colors.warning }
                      ]} 
                    />
                    <View style={[
                      styles.barIncome,
                      { backgroundColor: theme.colors.success }
                    ]} />
                  </View>
                  <View style={styles.barValues}>
                    <Text style={[styles.barValueText, { color: theme.colors.success }]}>
                      {formatCurrency(insights.comparison.new.income)}
                    </Text>
                    <Text style={[styles.barValueText, { color: theme.colors.warning }]}>
                      {formatCurrency(insights.comparison.new.expenses)}
                    </Text>
                    <Text style={[
                      styles.barValueText, 
                      { 
                        color: insights.comparison.new.disposable >= 0 
                          ? theme.colors.success 
                          : theme.colors.error 
                      }
                    ]}>
                      {formatCurrency(insights.comparison.new.disposable)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.summarySection}>
                <View style={styles.summaryHeader}>
                  <TrendingUp color={theme.colors.gradientEnd} size={20} />
                  <Text style={[styles.summaryTitle, { color: theme.colors.textPrimary }]}>
                    Lifestyle Change Summary
                  </Text>
                </View>
                <Text style={[styles.summaryText, { color: theme.colors.textSecondary }]}>
                  {insights.summary}
                </Text>
                <View style={[
                  styles.vibeContainer, 
                  { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }
                ]}>
                  <Text style={[styles.vibeTitle, { color: theme.colors.textPrimary }]}>
                    City Vibe: 
                  </Text>
                  <Text style={[styles.vibeText, { color: theme.colors.textSecondary }]}>
                    {insights.cityVibe}
                  </Text>
                </View>
              </View>

              <Text style={[styles.disclaimer, { color: theme.colors.textMuted }]}>
                Data is based on public averages in city centers. Costs may be lower in surrounding areas.
              </Text>
            </Animated.View>
          )}
        </Animated.View>
      )}
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    overflow: 'hidden',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  arrow: {
    transition: '0.3s',
  },
  content: {
    paddingTop: 8,
  },
  helperText: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 16,
    opacity: 0.8,
    lineHeight: 20,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
    fontFamily: Platform.select({
      ios: 'Inter-Medium',
      android: 'Inter-Medium',
      default: 'Inter-Medium, sans-serif',
    }),
  },
  currentStats: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statText: {
    fontSize: 14,
  },
  compareButton: {
    marginTop: 16,
  },
  resultsSection: {
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 24,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  statBlock: {
    flex: 1,
    minWidth: '45%',
  },
  statLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  comparisonSection: {
    marginBottom: 24,
  },
  comparisonTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  barContainer: {
    marginBottom: 16,
  },
  barLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  barBackground: {
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  barFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRadius: 12,
  },
  barIncome: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: '100%',
    borderRadius: 12,
  },
  barValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  barValueText: {
    fontSize: 12,
  },
  summarySection: {
    marginBottom: 16,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  vibeContainer: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  vibeTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  vibeText: {
    fontSize: 14,
    lineHeight: 20,
  },
  disclaimer: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default CityComparisonCard;