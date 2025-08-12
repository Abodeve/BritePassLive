import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Search, X } from 'lucide-react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { useThemeContext } from '../../context/ThemeContext';
import GlassCard from './GlassCard';
import industrySkills from '../../data/industry-skills.json';
import { parseDomain } from '../../lib/utils';
import softSkillsData from '../../data/soft-skills.json';

interface SkillsSelectorProps {
  domain: string;
  selectedHardSkills: string[];
  selectedSoftSkills: string[];
  onHardSkillsChange: (skills: string[]) => void;
  onSoftSkillsChange: (skills: string[]) => void;
}

const SkillsSelector: React.FC<SkillsSelectorProps> = ({
  domain,
  selectedHardSkills,
  selectedSoftSkills,
  onHardSkillsChange,
  onSoftSkillsChange,
}) => {
  const { theme } = useThemeContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [skillSearchResults, setSkillSearchResults] = useState<string[]>([]);
  const searchInputRef = useRef<TextInput>(null);
  const [domainSkills, setDomainSkills] = useState<string[]>([]);

  useEffect(() => {
    const parsedDomain = parseDomain(domain);
    console.log('Parsed domain:', parsedDomain);
    
    if (parsedDomain.industry && parsedDomain.name) {
      const industryData = industrySkills[parsedDomain.industry as keyof typeof industrySkills];
      if (industryData) {
        const domainData = industryData[parsedDomain.name];
        if (domainData && domainData.skills) {
          console.log('Found skills for domain:', domainData.skills);
          setDomainSkills(domainData.skills);
        } else {
          console.warn('No skills found for domain:', parsedDomain.name);
          setDomainSkills([]);
        }
      } else {
        console.warn('No data found for industry:', parsedDomain.industry);
        setDomainSkills([]);
      }
    } else {
      console.warn('Invalid domain data:', domain);
      setDomainSkills([]);
    }
  }, [domain]);

  const handleAddSkill = (skill: string) => {
    if (!selectedHardSkills.includes(skill)) {
      onHardSkillsChange([...selectedHardSkills, skill]);
    }
    setSearchQuery('');
    setSkillSearchResults([]);
    searchInputRef.current?.blur();
  };

  const handleRemoveSkill = (skill: string) => {
    onHardSkillsChange(selectedHardSkills.filter(s => s !== skill));
  };

  const handleToggleSoftSkill = (skill: string) => {
    if (selectedSoftSkills.includes(skill)) {
      onSoftSkillsChange(selectedSoftSkills.filter(s => s !== skill));
    } else {
      onSoftSkillsChange([...selectedSoftSkills, skill]);
    }
  };

  const handleSkillSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSkillSearchResults([]);
      return;
    }

    const results = domainSkills.filter(skill => 
      skill.toLowerCase().includes(query.toLowerCase())
    );
    setSkillSearchResults(results);
  };

  return (
    <View style={styles.container}>
      {/* DOMAIN SKILLS */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Domain Skills</Text>
        <View style={styles.skillsContainer}>
          {domainSkills.map((skill, index) => (
            <TouchableOpacity
              key={`domain-${skill}-${index}`}
              style={[
                styles.skillChip,
                { 
                  backgroundColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                  borderColor: 'transparent' 
                },
                selectedHardSkills.includes(skill) && [
                  styles.selectedSkillChip,
                  { 
                    backgroundColor: theme.isDark ? 'rgba(34, 211, 238, 0.1)' : 'rgba(34, 211, 238, 0.15)',
                    borderColor: theme.colors.gradientEnd 
                  }
                ],
              ]}
              onPress={() => {
                if (selectedHardSkills.includes(skill)) {
                  handleRemoveSkill(skill);
                } else {
                  handleAddSkill(skill);
                }
              }}
            >
              <Text
                style={[
                  styles.skillChipText,
                  { color: theme.colors.textSecondary },
                  selectedHardSkills.includes(skill) && [
                    styles.selectedSkillChipText,
                    { color: theme.colors.gradientEnd }
                  ],
                ]}
              >
                {skill}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* SEARCH ADDITIONAL SKILLS */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Search & Add Other Skills</Text>
        <View style={[
          styles.searchInputContainer, 
          { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }
        ]}>
          <Search color={theme.colors.textSecondary} size={20} />
          <TextInput
            ref={searchInputRef}
            placeholder="Search other skills..."
            placeholderTextColor={theme.colors.placeholder}
            value={searchQuery}
            onChangeText={handleSkillSearch}
            style={[styles.searchInput, { color: theme.colors.textPrimary }]}
          />
        </View>
        {skillSearchResults.length > 0 && (
          <ScrollView
            style={[
              styles.dropdown, 
              { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }
            ]}
            keyboardShouldPersistTaps="handled"
          >
            {skillSearchResults.map((skill) => (
              <TouchableOpacity
                key={skill}
                style={styles.dropdownItem}
                onPress={() => handleAddSkill(skill)}
              >
                <Text style={[styles.dropdownItemText, { color: theme.colors.textPrimary }]}>{skill}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* SELECTED HARD SKILLS */}
      {selectedHardSkills.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Selected Skills</Text>
          <View style={styles.skillsContainer}>
            {selectedHardSkills.map((skill, index) => (
              <Animated.View
                key={`selected-${skill}-${index}`}
                entering={FadeIn}
                exiting={FadeOut}
                style={[
                  styles.selectedSkillChip,
                  { 
                    backgroundColor: theme.isDark ? 'rgba(34, 211, 238, 0.1)' : 'rgba(34, 211, 238, 0.15)',
                    borderColor: theme.colors.gradientEnd 
                  }
                ]}
              >
                <Text style={[styles.selectedSkillChipText, { color: theme.colors.gradientEnd }]}>{skill}</Text>
                <TouchableOpacity
                  onPress={() => handleRemoveSkill(skill)}
                  style={styles.removeButton}
                >
                  <X color={theme.colors.gradientEnd} size={16} />
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </View>
      )}

      {/* SOFT SKILLS */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Soft Skills</Text>
        <View style={styles.skillsContainer}>
          {softSkillsData.soft_skills.map((skill, index) => (
            <TouchableOpacity
              key={`soft-${skill}-${index}`}
              style={[
                styles.skillChip,
                { 
                  backgroundColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                  borderColor: 'transparent' 
                },
                selectedSoftSkills.includes(skill) && [
                  styles.selectedSkillChip,
                  { 
                    backgroundColor: theme.isDark ? 'rgba(34, 211, 238, 0.1)' : 'rgba(34, 211, 238, 0.15)',
                    borderColor: theme.colors.gradientEnd 
                  }
                ],
              ]}
              onPress={() => handleToggleSoftSkill(skill)}
            >
              <Text
                style={[
                  styles.skillChipText,
                  { color: theme.colors.textSecondary },
                  selectedSoftSkills.includes(skill) && [
                    styles.selectedSkillChipText,
                    { color: theme.colors.gradientEnd }
                  ],
                ]}
              >
                {skill}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  selectedSkillChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skillChipText: { fontSize: 14 },
  selectedSkillChipText: { fontWeight: '600' },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 16 },
  dropdown: {
    marginTop: 8,
    borderRadius: 12,
    maxHeight: 150,
  },
  dropdownItem: { padding: 12 },
  dropdownItemText: { fontSize: 16 },
  removeButton: { marginLeft: 8 },
});

export default SkillsSelector;