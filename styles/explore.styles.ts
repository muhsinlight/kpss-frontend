import { Platform, StyleSheet } from 'react-native';
import { RedesignColors } from '../constants/theme';

const C = {
  bgBase: RedesignColors.bgBase,
  bgSurface: RedesignColors.bgSurface,
  accent: RedesignColors.accent,
  teal: RedesignColors.teal,
  lavender: RedesignColors.lavender,
  textPrimary: RedesignColors.textPrimary,
  textSecondary: RedesignColors.textSecondary,
  textMuted: RedesignColors.textMuted,
};

export const exploreStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bgBase,
  },
  header: {
    padding: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: C.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    color: C.textSecondary,
    marginTop: 3,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  searchBar: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: C.bgSurface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  searchText: {
    color: C.textMuted,
    fontSize: 14,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.textPrimary,
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  resourceCard: {
    width: '48%',
    backgroundColor: C.bgSurface,
    borderRadius: 18,
    padding: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
    position: 'relative',
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  resourceTitle: {
    color: C.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  resourceItems: {
    color: C.textMuted,
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
  extraSection: {
    paddingHorizontal: 20,
    marginTop: 28,
    marginBottom: 10,
  },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.bgSurface,
    padding: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 12,
  },
  linkInfo: {
    flex: 1,
  },
  linkTitle: {
    color: C.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  linkDesc: {
    color: C.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  // Utilities
  flex1: {
    flex: 1,
  },
});
