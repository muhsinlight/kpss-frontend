import { Dimensions, Platform, StyleSheet } from 'react-native';
import { RedesignColors } from '../constants/theme';

const { width } = Dimensions.get('window');

/**
 * KPSS App - Redesign UI Design System
 * Focus: Dark Theme, Sleek Cards, Vibrant Accents
 */
export const homeStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RedesignColors.bgBase,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  
  // --- Header ---
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 4,
    marginBottom: 20,
    marginTop: 20,
  },
  greeting: {
    fontSize: 13,
    color: RedesignColors.textSecondary,
    fontWeight: '500',
  },
  username: {
    fontSize: 26,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
    marginTop: 2,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  circleIcon: {
    width: 40,
    height: 40,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },

  // --- XP Card ---
  levelCard: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 18,
    padding: 16,
    paddingHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 140, 66, 0.15)',
    position: 'relative',
    overflow: 'hidden',
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  levelText: {
    fontSize: 14,
    fontWeight: '700',
    color: RedesignColors.textPrimary,
  },
  levelLabel: {
    fontSize: 12,
    color: RedesignColors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.06,
  },
  xpText: {
    fontSize: 13,
    fontWeight: '700',
    color: RedesignColors.accent,
  },
  progressContainer: {
    height: 8,
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: RedesignColors.accent, // We'll use accent for simplicity or LinearGradient if available
    borderRadius: 99,
  },

  // --- Section Titles ---
  sectionTitle: {
    paddingHorizontal: 4,
    fontSize: 17,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
    marginBottom: 14,
  },

  // --- Grid Cards ---
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  boxContainer: {
    width: (width - 52) / 2,
    aspectRatio: 1.5,
  },
  blobBackground: {
    display: 'none', // Removed in new design
  },
  glassContent: {
    flex: 1,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 18,
    padding: 14,
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  cardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: RedesignColors.textPrimary,
    lineHeight: 17,
  },

  // --- AI Section ---
  aiSection: {
    marginBottom: 20,
  },
  aiCard: {
    backgroundColor: RedesignColors.bgSurface, // or a gradient
    borderRadius: 18,
    padding: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(139, 127, 232, 0.25)',
  },
  aiIllustration: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: RedesignColors.lavender,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: RedesignColors.lavender,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  aiContent: {
    flex: 1,
  },
  aiTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: RedesignColors.textPrimary,
  },
  aiSubtitle: {
    fontSize: 12,
    color: RedesignColors.textSecondary,
    marginTop: 2,
  },
  aiButton: {
    display: 'none', // Changed to whole card click or arrow
  },
  aiButtonText: {
    display: 'none',
  },
  aiArrow: {
    fontSize: 18,
    color: RedesignColors.lavender,
  },

  // --- Utils ---
  meshBlob: {
    display: 'none', // Removed in new design
  },

  // --- Countdown Card ---
  countdownCard: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 18,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(62, 207, 178, 0.2)',
  },
  countdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  countdownIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: RedesignColors.tealSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: RedesignColors.textPrimary,
  },
  countdownDate: {
    fontSize: 11,
    color: RedesignColors.teal,
    fontWeight: '600',
    marginTop: 1,
  },
  countdownBoxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countdownBox: {
    flex: 1,
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownNum: {
    fontSize: 22,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  countdownUnit: {
    fontSize: 10,
    color: RedesignColors.textMuted,
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  countdownSep: {
    width: 16,
    alignItems: 'center',
  },
  countdownSepText: {
    fontSize: 20,
    fontWeight: '800',
    color: RedesignColors.textMuted,
    marginBottom: 14,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  profileMenu: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 32,
    padding: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },

  // --- Chat Modal Styles ---
  chatModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  chatModalWindow: {
    backgroundColor: RedesignColors.bgBase,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    height: '92%',
    paddingTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  chatHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
  },
  messageList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  messageBubble: {
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
    maxWidth: '85%',
  },
  userBubble: {
    backgroundColor: RedesignColors.accent,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: RedesignColors.bgSurface,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    color: RedesignColors.textPrimary,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom: Platform.select({ ios: 40, default: 20 }),
    backgroundColor: RedesignColors.bgBase,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  textInput: {
    flex: 1,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 15,
    maxHeight: 100,
    color: RedesignColors.textPrimary,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: RedesignColors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: RedesignColors.bgSurface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  attachmentPreview: {
    padding: 10,
    backgroundColor: RedesignColors.bgSurface,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: RedesignColors.tealSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  attachmentText: {
    fontSize: 13,
    color: RedesignColors.teal,
    fontWeight: '600',
    maxWidth: 200,
  },
  messageAttachment: {
    marginTop: 8,
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  messageImage: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginTop: 8,
  },
  attachmentModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  attachmentModalContent: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 30,
    padding: 25,
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  attachmentModalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: RedesignColors.textPrimary,
    marginBottom: 10,
    textAlign: 'center',
  },
  attachmentModalDesc: {
    fontSize: 14,
    color: RedesignColors.textSecondary,
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },
  attachmentActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    gap: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  attachmentActionText: {
    color: RedesignColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  attachmentCancelBtn: {
    padding: 15,
    marginTop: 5,
    alignItems: 'center',
  },
  attachmentCancelText: {
    color: RedesignColors.textMuted,
    fontSize: 15,
    fontWeight: '800',
  },
  permissionInfoView: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  permissionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: RedesignColors.tealSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 14,
    color: RedesignColors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 25,
  },
  confirmBtn: {
    backgroundColor: RedesignColors.tealSoft,
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 18,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: RedesignColors.teal,
  },
  confirmBtnText: {
    color: RedesignColors.teal,
    fontSize: 16,
    fontWeight: '800',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  loadingText: {
    fontSize: 13,
    color: RedesignColors.textSecondary,
    fontWeight: '600',
  },
  
  // Utility Classes
  flex1: {
    flex: 1,
  },
  countdownSeconds: {
    color: RedesignColors.accent,
  },
  
  // New Utilities
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  attachmentName: {
    color: RedesignColors.textPrimary,
    fontSize: 13,
  },
  marginTop8: {
    marginTop: 8,
  },
  opacity05: {
    opacity: 0.5,
  },
  
  // Profile Modal Styles
  profileHeader: {
    alignItems: 'center',
    marginBottom: 25,
  },
  profileAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: RedesignColors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileUsername: {
    fontSize: 24,
    fontWeight: '900',
    color: RedesignColors.textPrimary,
  },
  profileStatus: {
    color: RedesignColors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  profileLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  profileLogoutIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileLogoutText: {
    fontSize: 17,
    color: '#FF6B6B',
    fontWeight: '800',
  },
  closeBtn: {
    alignSelf: 'flex-end',
    marginBottom: 15,
  },
});
