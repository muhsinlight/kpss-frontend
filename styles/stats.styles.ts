import { Platform, StyleSheet } from 'react-native';
import { RedesignColors } from '../constants/theme';

export const statsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RedesignColors.bgBase,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: RedesignColors.textSecondary,
    marginTop: 4,
  },
  levelCard: {
    backgroundColor: RedesignColors.bgOverlay,
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: RedesignColors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    ...Platform.select({
      ios: {
        shadowColor: RedesignColors.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: `0px 4px 8px rgba(255, 140, 66, 0.3)`,
      },
    }),
  },
  levelText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  levelInfo: {
    flex: 1,
  },
  levelTitle: {
    color: RedesignColors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  xpText: {
    color: RedesignColors.textSecondary,
    fontSize: 14,
    marginTop: 2,
  },
  xpBarBg: {
    height: 12,
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 6,
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: RedesignColors.accent,
    borderRadius: 6,
  },
  overviewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.2)',
      },
    }),
  },
  overviewBox: {
    alignItems: 'center',
    flex: 1,
  },
  overviewBoxMiddle: {
    flex: 1.2,
    alignItems: 'center',
  },
  overviewValue: {
    fontSize: 22,
    fontWeight: '700',
    color: RedesignColors.textPrimary,
  },
  overviewLabel: {
    fontSize: 12,
    color: RedesignColors.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  circularRate: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 8,
    borderColor: RedesignColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 140, 66, 0.05)',
    ...Platform.select({
      ios: {
        shadowColor: RedesignColors.accent,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 15,
      },
      web: {
        boxShadow: `0px 0px 15px rgba(255, 140, 66, 0.4)`,
      },
    }),
  },
  circularValue: {
    fontSize: 22,
    fontWeight: '800',
    color: RedesignColors.accent,
  },
  circularLabel: {
    fontSize: 10,
    color: RedesignColors.accent,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: RedesignColors.textPrimary,
  },
  topicAnalysisContainer: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  topicInfo: {
    flex: 1,
  },
  topicName: {
    fontSize: 15,
    fontWeight: '600',
    color: RedesignColors.textPrimary,
  },
  topicLesson: {
    fontSize: 12,
    color: RedesignColors.textMuted,
    marginTop: 2,
  },
  topicRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topicRate: {
    fontSize: 16,
    fontWeight: '700',
  },
  recommendationCard: {
    backgroundColor: RedesignColors.bgOverlay,
    borderRadius: 24,
    padding: 20,
    marginBottom: 32,
    borderLeftWidth: 6,
    borderLeftColor: RedesignColors.teal,
    ...Platform.select({
      ios: {
        shadowColor: RedesignColors.teal,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      web: {
        boxShadow: `0px 4px 12px rgba(62, 207, 178, 0.1)`,
      },
    }),
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: RedesignColors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recommendationTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: RedesignColors.textPrimary,
  },
  recommendationText: {
    fontSize: 14,
    color: RedesignColors.textSecondary,
    lineHeight: 22,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 20,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
    marginBottom: 16,
    paddingLeft: 4,
  },
  lessonsContainer: {
    gap: 16,
  },
  lessonCard: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  lessonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  lessonName: {
    fontSize: 17,
    fontWeight: '700',
    color: RedesignColors.textPrimary,
  },
  lessonRate: {
    fontSize: 15,
    fontWeight: '700',
    color: RedesignColors.textSecondary,
  },
  progressBarBg: {
    height: 10,
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: RedesignColors.teal,
    borderRadius: 5,
  },
  lessonDetails: {
    flexDirection: 'row',
    gap: 20,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  detailText: {
    fontSize: 13,
    color: RedesignColors.textSecondary,
    fontWeight: '600',
  },
  emptyCard: {
    padding: 40,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: RedesignColors.bgElevated,
  },
  emptyText: {
    color: RedesignColors.textMuted,
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
});
