import { Platform, StyleSheet } from 'react-native';

export const notesStyles = StyleSheet.create({
  // ─── Layout ─────────────────────────────────
  container: {
    flex: 1,
    backgroundColor: '#0F0F1E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E1E30',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginLeft: 14,
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },

  // ─── Folders ────────────────────────────────
  sectionTitle: {
    color: '#8E94B0',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
    marginTop: 8,
  },
  folderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16182A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#22253A',
  },
  folderIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  folderInfo: {
    flex: 1,
  },
  folderName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  folderMeta: {
    color: '#555D7A',
    fontSize: 12,
    marginTop: 3,
  },
  deleteBtn: {
    padding: 8,
  },

  // ─── Notes ──────────────────────────────────
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16182A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#22253A',
  },
  noteIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  noteInfo: {
    flex: 1,
  },
  noteTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  noteMeta: {
    color: '#555D7A',
    fontSize: 12,
    marginTop: 3,
  },
  noteActions: {
    flexDirection: 'row',
    gap: 6,
  },
  noteActionBtn: {
    padding: 6,
  },
  sharedBadge: {
    backgroundColor: 'rgba(78, 205, 196, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 5,
    alignSelf: 'flex-start',
  },
  sharedBadgeText: {
    color: '#4ECDC4',
    fontSize: 10,
    fontWeight: '700',
  },

  // ─── Fab Buttons ────────────────────────────
  fabRow: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    flexDirection: 'column',
    gap: 12,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 15,
      },
      android: {
        elevation: 10,
      },
      web: {
        boxShadow: '0px 8px 15px rgba(108, 99, 255, 0.5)',
      },
    }),
  },
  fabLabel: {
    position: 'absolute',
    right: 68,
    backgroundColor: '#1E2130',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 100,
  },
  fabLabelText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
  },

  // ─── Modals ─────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#16182A',
    borderRadius: 32,
    padding: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.6,
        shadowRadius: 30,
      },
      android: {
        elevation: 20,
      },
      web: {
        boxShadow: '0px 20px 30px rgba(0, 0, 0, 0.6)',
      },
    }),
  },
  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  modalInput: {
    backgroundColor: '#0F0F1E',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2A2A4A',
    marginBottom: 12,
  },
  modalTextArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 12,
  },
  modalCancel: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  modalCancelText: {
    color: '#8E94B0',
    fontWeight: 'bold',
  },
  modalConfirm: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  modalConfirmText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // ─── Share Modal ────────────────────────────
  shareCodeBox: {
    backgroundColor: '#0F0F1E',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  shareCodeLabel: {
    color: '#8E94B0',
    fontSize: 12,
    marginBottom: 8,
  },
  shareCodeText: {
    color: '#4ECDC4',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 4,
  },
  shareCodeHint: {
    color: '#555D7A',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },

  // ─── Import ─────────────────────────────────
  importSection: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#22253A',
    paddingTop: 20,
  },
  importTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },

  // ─── Voice Recording ───────────────────────
  recordingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  recordingCard: {
    backgroundColor: '#16182A',
    borderRadius: 28,
    padding: 36,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: '#22253A',
  },
  recordingPulse: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  recordingPulseInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 107, 107, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingTime: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '300',
    marginBottom: 8,
    fontVariant: ['tabular-nums'],
  },
  recordingLabel: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 30,
  },
  recordingActions: {
    flexDirection: 'row',
    gap: 20,
  },
  recordStopBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordCancelBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#2A2A4A',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ─── Note Detail ────────────────────────────
  detailContainer: {
    flex: 1,
    backgroundColor: '#0F0F1E',
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E1E30',
  },
  detailTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 14,
    flex: 1,
  },
  detailContent: {
    padding: 20,
  },
  detailText: {
    color: '#E0E0E0',
    fontSize: 16,
    lineHeight: 26,
  },
  audioPlayerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16182A',
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: '#22253A',
  },
  playBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  audioInfo: {
    flex: 1,
  },
  audioTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  audioDuration: {
    color: '#555D7A',
    fontSize: 12,
    marginTop: 2,
  },

  // ─── Empty State ────────────────────────────
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    opacity: 0.6,
  },
  emptyText: {
    color: '#8E94B0',
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubText: {
    color: '#555D7A',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },

  // ─── Smart Practice ────────────────────────
  spContainer: {
    flex: 1,
    backgroundColor: '#0F0F1E',
  },
  spHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E1E30',
  },
  spHeaderTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 14,
    flex: 1,
  },
  spScrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // Upload area
  uploadArea: {
    backgroundColor: '#16182A',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#22253A',
    borderStyle: 'dashed',
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  uploadAreaActive: {
    borderColor: '#6C63FF',
    backgroundColor: 'rgba(108, 99, 255, 0.05)',
  },
  uploadIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: 'rgba(108, 99, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  uploadDesc: {
    color: '#555D7A',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  uploadBtnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#22253A',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  uploadBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },

  // Preview
  previewContainer: {
    backgroundColor: '#16182A',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#22253A',
  },
  previewImage: {
    width: '100%',
    height: 250,
  },
  previewActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  previewChangeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#22253A',
  },
  previewChangeBtnText: {
    color: '#8E94B0',
    fontSize: 14,
    fontWeight: '600',
  },

  // Message input
  messageInput: {
    backgroundColor: '#16182A',
    borderRadius: 16,
    padding: 16,
    color: '#fff',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#22253A',
    marginTop: 16,
    minHeight: 60,
    textAlignVertical: 'top',
  },

  // Send button
  sendBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  sendBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

  // Loading
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  loadingText: {
    color: '#8E94B0',
    fontSize: 15,
  },
  loadingSubText: {
    color: '#555D7A',
    fontSize: 13,
    textAlign: 'center',
  },

  // Result section
  resultSection: {
    marginTop: 24,
  },
  resultHeader: {
    marginBottom: 20,
  },
  resultTopicBadge: {
    backgroundColor: 'rgba(108, 99, 255, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  resultTopicText: {
    color: '#6C63FF',
    fontSize: 13,
    fontWeight: '700',
  },
  originalQuestionCard: {
    backgroundColor: 'rgba(78, 205, 196, 0.05)',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.15)',
    borderLeftWidth: 4,
    borderLeftColor: '#4ECDC4',
  },
  originalQuestionLabel: {
    color: '#4ECDC4',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  originalQuestionText: {
    color: '#E0E0E0',
    fontSize: 15,
    lineHeight: 22,
  },

  // Quiz cards
  quizCard: {
    backgroundColor: '#16182A',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#22253A',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
      },
    }),
  },
  quizNumber: {
    color: '#6C63FF',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
  },
  quizQuestion: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    marginBottom: 16,
  },
  quizOption: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#0F0F1E',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: '#22253A',
  },
  quizOptionSelected: {
    borderColor: '#6C63FF',
    backgroundColor: 'rgba(108, 99, 255, 0.08)',
  },
  quizOptionCorrect: {
    borderColor: '#4ECDC4',
    backgroundColor: 'rgba(78, 205, 196, 0.08)',
  },
  quizOptionWrong: {
    borderColor: '#FF6B6B',
    backgroundColor: 'rgba(255, 107, 107, 0.08)',
  },
  quizOptionText: {
    color: '#E0E0E0',
    fontSize: 15,
  },
  quizSolution: {
    marginTop: 12,
    padding: 14,
    backgroundColor: 'rgba(78, 205, 196, 0.08)',
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#4ECDC4',
  },
  quizSolutionLabel: {
    color: '#4ECDC4',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  quizSolutionText: {
    color: '#C0C0C0',
    fontSize: 14,
    lineHeight: 21,
  },

  // Reset
  resetBtn: {
    backgroundColor: '#22253A',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  resetBtnText: {
    color: '#8E94B0',
    fontSize: 15,
    fontWeight: '600',
  },
  systemNoteContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: 'rgba(78, 205, 196, 0.05)',
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#4ECDC4',
  },
  systemNoteLabel: {
    color: '#4ECDC4',
    fontWeight: 'bold',
    fontSize: 12,
    marginBottom: 4,
  },
  systemNoteText: {
    color: '#8E94B0',
    fontSize: 13,
    lineHeight: 18,
  },
  answeredCountText: {
    color: '#8E94B0',
    fontSize: 14,
    fontWeight: '600',
  },
  // ─── Error States ───────────────────────────
  errorContainer: {
    flex: 1,
    backgroundColor: '#0F0F1E',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    color: '#fff',
    marginTop: 16,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
  },
});
