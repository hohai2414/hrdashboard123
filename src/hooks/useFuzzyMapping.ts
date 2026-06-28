import { useCallback } from 'react';
import Fuse from 'fuse.js';
import { MappingResult } from '../types';
import { ALL_GROUPS, UNCLASSIFIED_GROUP } from '../constants/groups';

export function useFuzzyMapping() {
  const mapDepartments = useCallback((departments: string[]): MappingResult[] => {
    const results: MappingResult[] = [];

    for (const dept of departments) {
      const deptLower = dept.toLowerCase().trim();
      let bestMatch: { group: string; confidence: number } | null = null;

      // First: exact match against department names
      for (const group of ALL_GROUPS) {
        const exactMatch = group.departments.find(
          (d) => d.toLowerCase() === deptLower
        );
        if (exactMatch) {
          bestMatch = { group: group.groupName, confidence: 1 };
          break;
        }
      }

      // Second: keyword containment check
      if (!bestMatch) {
        for (const group of ALL_GROUPS) {
          for (const keyword of group.keywords) {
            if (deptLower.includes(keyword.toLowerCase()) || keyword.toLowerCase().includes(deptLower)) {
              const confidence = keyword.length / Math.max(dept.length, keyword.length);
              if (!bestMatch || confidence > bestMatch.confidence) {
                bestMatch = { group: group.groupName, confidence: Math.min(confidence + 0.3, 0.95) };
              }
            }
          }
        }
      }

      // Third: fuzzy matching with fuse.js
      if (!bestMatch || bestMatch.confidence < 0.5) {
        for (const group of ALL_GROUPS) {
          const fuse = new Fuse(group.keywords, {
            threshold: 0.4,
            includeScore: true,
          });

          const fuseResults = fuse.search(dept);
          if (fuseResults.length > 0 && fuseResults[0].score !== undefined) {
            const confidence = 1 - fuseResults[0].score;
            if (!bestMatch || confidence > bestMatch.confidence) {
              bestMatch = { group: group.groupName, confidence };
            }
          }
        }
      }

      results.push({
        department: dept,
        mappedGroup: bestMatch && bestMatch.confidence >= 0.3 ? bestMatch.group : UNCLASSIFIED_GROUP,
        confidence: bestMatch ? bestMatch.confidence : 0,
        isManual: false,
      });
    }

    return results;
  }, []);

  return { mapDepartments };
}
