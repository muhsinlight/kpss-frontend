import { Dimensions, StyleSheet } from 'react-native';
import { RedesignColors } from '../constants/theme';

const { width } = Dimensions.get('window');

export const socialStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RedesignColors.bgBase,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
  },
  headerGradientText: {
    color: RedesignColors.accent,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: RedesignColors.bgSurface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: RedesignColors.accent,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: RedesignColors.bgBase,
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // Tab Pill Row
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 6,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: RedesignColors.bgSurface,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeTab: {
    backgroundColor: RedesignColors.accentSoft,
    borderColor: 'rgba(255,140,66,0.3)',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: RedesignColors.textSecondary,
  },
  activeTabText: {
    color: RedesignColors.accent,
  },

  // Compose Bar
  createPostContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 18,
    padding: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  createPostAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: RedesignColors.lavender,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createPostInput: {
    flex: 1,
    color: RedesignColors.textMuted,
    fontSize: 14,
  },
  createPostImageBtn: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: RedesignColors.tealSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Post Card
  postCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  postAvatarText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  postUsername: {
    color: RedesignColors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  postTime: {
    color: RedesignColors.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  postBadge: {
    alignSelf: 'flex-start',
    backgroundColor: RedesignColors.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
    marginBottom: 8,
  },
  postBadgeText: {
    color: RedesignColors.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  postContent: {
    color: RedesignColors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 14,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  postAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  postActionText: {
    color: RedesignColors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  postActionTextLiked: {
    color: '#FF6B8A',
  },

  // Comment section
  commentSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 10,
  },
  commentAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(108, 99, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentAvatarText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  commentBubble: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  commentUsername: {
    color: '#6C63FF',
    fontWeight: '700',
    fontSize: 12,
    marginBottom: 2,
  },
  commentText: {
    color: '#ccc',
    fontSize: 13,
    lineHeight: 18,
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  commentInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: '#fff',
    fontSize: 13,
  },
  commentSendBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Create Post Modal
  createPostModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  createPostModalContent: {
    backgroundColor: RedesignColors.bgSurface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 25,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  createPostModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  createPostModalTitle: {
    color: RedesignColors.textPrimary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  publishBtn: {
    backgroundColor: RedesignColors.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  publishBtnDisabled: {
    opacity: 0.4,
  },
  publishBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  newPostInput: {
    color: RedesignColors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  newPostActions: {
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 16,
  },
  newPostActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  newPostActionText: {
    color: RedesignColors.textSecondary,
    fontSize: 13,
  },

  // Leaderboard
  leaderboardContainer: {
    flex: 1,
  },
  leaderboardHeader: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  leaderboardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  leaderboardSubtitle: {
    fontSize: 13,
    color: '#777',
  },
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: 24,
    paddingHorizontal: 20,
    gap: 8,
  },
  podiumItem: {
    alignItems: 'center',
    flex: 1,
  },
  podiumFirst: {
    marginBottom: 20,
  },
  podiumAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  podiumAvatarFirst: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  podiumAvatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  podiumAvatarTextFirst: {
    fontSize: 24,
  },
  podiumName: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
  },
  podiumScore: {
    color: '#6C63FF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  podiumRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  podiumRankText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  podiumBar: {
    width: '90%',
    borderRadius: 8,
    marginTop: 8,
  },
  leaderboardList: {
    paddingHorizontal: 16,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 20,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  leaderboardItemHighlight: {
    borderColor: RedesignColors.accentSoft,
  },
  leaderboardRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderboardRankText: {
    color: RedesignColors.textMuted,
    fontWeight: 'bold',
    fontSize: 14,
  },
  leaderboardAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderboardAvatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  leaderboardInfo: {
    flex: 1,
  },
  leaderboardName: {
    color: RedesignColors.textPrimary,
    fontWeight: '600',
    fontSize: 14,
  },
  leaderboardStat: {
    color: RedesignColors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  leaderboardPoints: {
    alignItems: 'flex-end',
  },
  leaderboardPointsText: {
    color: RedesignColors.accent,
    fontWeight: 'bold',
    fontSize: 16,
  },
  leaderboardPointsLabel: {
    color: RedesignColors.textMuted,
    fontSize: 10,
  },

  // Friends Section
  friendsContainer: {
    flex: 1,
  },
  friendsSearchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  friendsSearchInput: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 14,
  },
  friendRequestsSection: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionLabel: {
    color: '#6C63FF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  friendRequestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(108, 99, 255, 0.08)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.15)',
  },
  friendRequestAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(108, 99, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  friendRequestAvatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  friendRequestInfo: {
    flex: 1,
  },
  friendRequestName: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  friendRequestTime: {
    color: '#555',
    fontSize: 11,
    marginTop: 2,
  },
  friendRequestActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptBtn: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  acceptBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  rejectBtn: {
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  rejectBtnText: {
    color: '#FF6B6B',
    fontWeight: 'bold',
    fontSize: 12,
  },
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  friendAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  friendAvatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
  },
  friendOnlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#0A0A0F',
  },
  friendInfo: {
    flex: 1,
  },
  friendName: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  friendStatus: {
    fontSize: 12,
    marginTop: 2,
  },
  friendChatBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(108, 99, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  addFriendBtn: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  addFriendBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },

  // Messages Section
  messagesContainer: {
    flex: 1,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  conversationAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  conversationAvatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  conversationInfo: {
    flex: 1,
  },
  conversationName: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  conversationLastMessage: {
    color: '#666',
    fontSize: 13,
    marginTop: 3,
  },
  conversationMeta: {
    alignItems: 'flex-end',
  },
  conversationTime: {
    color: '#555',
    fontSize: 11,
    marginBottom: 6,
  },
  unreadBadge: {
    backgroundColor: '#6C63FF',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },

  // Edit Post/Comment
  editContainer: {
    marginBottom: 14,
  },
  editInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: '#fff',
    padding: 12,
    borderRadius: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  editCommentInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: '#fff',
    borderRadius: 8,
    padding: 8,
    fontSize: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 14,
    marginTop: 10,
  },
  editActionsSmall: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 6,
  },
  cancelText: {
    color: '#aaa',
    fontWeight: '500',
  },
  saveText: {
    color: '#6C63FF',
    fontWeight: 'bold',
  },
  cancelTextSmall: {
    color: '#aaa',
    fontSize: 12,
  },
  saveTextSmall: {
    color: '#6C63FF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // Search & Hashtags
  feedSearchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
    marginTop: 10,
  },
  feedSearchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  feedSearchInput: {
    flex: 1,
    padding: 12,
    fontSize: 14,
    color: '#fff',
  },
  hashtagList: {
    marginTop: 12,
  },
  hashtagPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  hashtagText: {
    fontWeight: '500',
    fontSize: 13,
  },

  // Empty State
  emptyState: {
    padding: 20,
    alignItems: 'center',
  },
  emptyStateText: {
    color: '#888',
  },

  // Image Preview in Create Post
  imagePreviewContainer: {
    position: 'relative',
    margin: 16,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 4,
  },

  // Layout Helpers
  flex1: {
    flex: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mt10: {
    marginTop: 10,
  },
  mb14: {
    marginBottom: 14,
  },
  relative: {
    position: 'relative',
  },
  onlineBg: {
    backgroundColor: '#4ECDC4',
  },
  offlineBg: {
    backgroundColor: '#555',
  },
  onlineText: {
    color: '#4ECDC4',
  },
  offlineText: {
    color: '#555',
  },
  sectionLabelPH16: {
    color: '#6C63FF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
  },
  chatImage: {
    width: 180,
    height: 140,
    borderRadius: 12,
    marginBottom: 6,
  },
  emptyMessagesContainer: {
    alignItems: 'center',
    marginTop: 80,
  },
  emptyMessagesText: {
    color: '#555',
    fontSize: 16,
    marginTop: 16,
  },
  podiumRankGold: {
    backgroundColor: '#FFD700',
  },
  podiumRankSilver: {
    backgroundColor: '#C0C0C0',
  },
  podiumRankBronze: {
    backgroundColor: '#CD7F32',
  },
  podiumBarGold: {
    height: 80,
    backgroundColor: 'rgba(255,215,0,0.15)',
  },
  podiumBarSilver: {
    height: 60,
    backgroundColor: 'rgba(192,192,192,0.2)',
  },
  podiumBarBronze: {
    height: 45,
    backgroundColor: 'rgba(205,127,50,0.15)',
  },
  podiumNameBold: {
    fontWeight: 'bold',
  },
  winnerBadge: {
    fontSize: 10,
    color: '#FFD700',
    marginBottom: 2,
    fontWeight: 'bold',
  },
  podiumScoreWinner: {
    fontSize: 18,
    color: '#FFD700',
  },
  h30: {
    height: 30,
  },

  // Chat View
  chatViewContainer: {
    flex: 1,
    backgroundColor: RedesignColors.bgBase,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    gap: 12,
  },
  chatBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: RedesignColors.bgSurface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatHeaderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatHeaderAvatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  chatHeaderInfo: {
    flex: 1,
  },
  chatHeaderName: {
    color: RedesignColors.textPrimary,
    fontWeight: '700',
    fontSize: 16,
  },
  chatHeaderStatus: {
    color: RedesignColors.teal,
    fontSize: 12,
    marginTop: 1,
  },
  chatMessages: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chatBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 6,
  },
  chatBubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: RedesignColors.accent,
    borderBottomRightRadius: 4,
  },
  chatBubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: RedesignColors.bgSurface,
    borderBottomLeftRadius: 4,
  },
  chatBubbleText: {
    color: RedesignColors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
  chatBubbleTime: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  chatInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(10, 10, 15, 0.95)',
  },
  chatEmojiBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatPhotoBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(78, 205, 196, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: '#fff',
    fontSize: 14,
    maxHeight: 100,
  },
  chatSendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatSendBtnDisabled: {
    opacity: 0.4,
  },

  // Emoji Picker
  emojiPicker: {
    backgroundColor: '#1A1A24',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  emojiBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  emojiText: {
    fontSize: 24,
  },

  // Premium Modal
  premiumModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  premiumCard: {
    backgroundColor: '#1A1A24',
    borderRadius: 28,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.3)',
  },
  premiumIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(108, 99, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  premiumTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  premiumSubtitle: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  premiumFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
    width: '100%',
  },
  premiumFeatureIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(108, 99, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  premiumFeatureText: {
    color: '#ccc',
    fontSize: 14,
    flex: 1,
  },
  premiumPriceContainer: {
    marginTop: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  premiumPrice: {
    color: '#6C63FF',
    fontSize: 36,
    fontWeight: '800',
  },
  premiumPriceLabel: {
    color: '#666',
    fontSize: 13,
  },
  premiumBuyBtn: {
    backgroundColor: '#6C63FF',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  premiumBuyBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  premiumCloseBtn: {
    paddingVertical: 12,
  },
  premiumCloseBtnText: {
    color: '#666',
    fontSize: 14,
  },

  // Request counter
  requestCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  requestCounterText: {
    color: '#666',
    fontSize: 12,
  },
  requestCounterBar: {
    width: 120,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  requestCounterFill: {
    height: '100%',
    backgroundColor: '#6C63FF',
    borderRadius: 2,
  },
  requestCounterWarning: {
    backgroundColor: '#FF6B6B',
  },

  // Tab Settings Modal
  tabSettingsModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  tabSettingsContent: {
    backgroundColor: '#1A1A24',
    width: '100%',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.2)',
  },
  tabSettingsTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  tabSettingsSubtitle: {
    color: '#777',
    fontSize: 14,
    marginBottom: 24,
    textAlign: 'center',
  },
  tabSettingsList: {
    marginBottom: 24,
  },
  tabSettingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    gap: 12,
  },
  tabSettingsItemText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  tabSettingsActions: {
    flexDirection: 'row',
    gap: 8,
  },
  tabSettingsMoveBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabSettingsFooter: {
    flexDirection: 'column',
    gap: 12,
  },
  resetBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  resetBtnText: {
    color: '#FF6B6B',
    fontWeight: '700',
    fontSize: 15,
  },
  saveBtn: {
    backgroundColor: '#6C63FF',
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 16,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
