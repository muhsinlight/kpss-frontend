import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Post, useSocial } from '../../context/SocialContext';
import { socialStyles as styles } from '../../styles/social.styles';
import { getAvatarColor, getTimeAgo } from './SocialUtils';
import SmartText from './SmartText';

export const TRENDING_HASHTAGS = ['#kpss', '#yargı', '#tarih', '#matematik', '#coğrafya'];

interface FeedTabProps {
  panHandlers?: any;
  setActiveTab?: (tab: any) => void;
}

export default function FeedTab({ panHandlers, setActiveTab }: FeedTabProps) {
  const { user } = useAuth();
  const { 
    posts, isLoadingPosts, fetchPosts, createPost, likePost, 
    commentOnPost, deletePost, editPost, deleteComment, editComment,
    setActiveChat, sendFriendRequest, fetchConversation
  } = useSocial();

  const [feedSearchQuery, setFeedSearchQuery] = useState('');
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);

  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const [commentTexts, setCommentTexts] = useState<{ [key: string]: string }>({});
  const [expandedComments, setExpandedComments] = useState<string[]>([]);

  // Edit states
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingPostText, setEditingPostText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const [editingCommentPostId, setEditingCommentPostId] = useState<string | null>(null);

  const handleCreatePost = async () => {
    if (newPostText.trim()) {
      setIsPosting(true);
      await createPost(newPostText);
      setNewPostText('');
      setShowCreatePost(false);
      setIsPosting(false);
    }
  };

  const toggleComments = (postId: string) => {
    setExpandedComments(prev =>
      prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
    );
  };

  const handleDeletePost = (postId: string) => {
    Alert.alert('Gönderiyi Sil', 'Bu gönderiyi silmek istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => deletePost(postId) },
    ]);
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    Alert.alert('Yorumu Sil', 'Bu yorumu silmek istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => deleteComment(postId, commentId) },
    ]);
  };

  const handleSaveEditPost = async () => {
    if (editingPostId && editingPostText.trim()) {
      await editPost(editingPostId, editingPostText);
      setEditingPostId(null);
    }
  };

  const handleSaveEditComment = async () => {
    if (editingCommentId && editingCommentPostId && editingCommentText.trim()) {
      await editComment(editingCommentPostId, editingCommentId, editingCommentText);
      setEditingCommentId(null);
      setEditingCommentPostId(null);
    }
  };

  const handleUserAction = (author: { id: string, username: string }) => {
    if (author.id === user?.id) return; // Don't act on yourself

    Alert.alert(
      author.username,
      'Bir işlem seçin',
      [
        {
          text: 'Mesaj Gönder 💬',
          onPress: () => {
            setActiveChat(author.id);
            fetchConversation(author.id);
            if (setActiveTab) setActiveTab('messages');
          }
        },
        {
          text: 'Arkadaşlık İsteği Gönder 👤+',
          onPress: () => {
            sendFriendRequest(author.username);
          }
        },
        {
          text: 'İptal',
          style: 'cancel'
        }
      ]
    );
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.content.toLowerCase().includes(feedSearchQuery.toLowerCase());
    const matchesHashtag = activeHashtag ? post.content.toLowerCase().includes(activeHashtag) : true;
    return matchesSearch && matchesHashtag;
  });

  const isMyPost = (post: Post) => post.author?.id === user?.id;
  const isMyComment = (comment: any) => comment.author?.id === user?.id;

  // ─── Post Menu (3 dots) ──────────────
  const renderPostMenu = (post: Post) => {
    if (!isMyPost(post)) return null;
    return (
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TouchableOpacity onPress={() => { setEditingPostId(post.id); setEditingPostText(post.content); }}>
          <Ionicons name="pencil" size={16} color="#6C63FF" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDeletePost(post.id)}>
          <Ionicons name="trash" size={16} color="#FF6B6B" />
        </TouchableOpacity>
      </View>
    );
  };

  // ─── Exam Result Card ────────────────────
  const renderExamResultCard = (post: Post) => {
    const meta = post.metadata || {};
    const correct = meta.correct || 0;
    const wrong = meta.wrong || 0;
    const total = meta.total || 0;
    const empty = total - correct - wrong;
    const time = meta.time || '';
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    return (
      <View key={post.id} style={styles.postCard}>
        <TouchableOpacity 
          style={styles.postHeader}
          onPress={() => handleUserAction(post.author)}
          activeOpacity={0.7}
        >
          <View style={[styles.postAvatar, { backgroundColor: getAvatarColor(post.author.username) }]}>
            <Text style={styles.postAvatarText}>{post.author.username[0]}</Text>
          </View>
          <View style={styles.flex1}>
            <Text style={styles.postUsername}>{post.author.username}</Text>
            <Text style={styles.postTime}>{getTimeAgo(post.createdAt)}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ backgroundColor: 'rgba(108,99,255,0.15)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
              <Text style={{ color: '#6C63FF', fontSize: 10, fontWeight: '700' }}>SINAV SONUCU</Text>
            </View>
            {renderPostMenu(post)}
          </View>
        </TouchableOpacity>

        {/* Exam Result Display */}
        <View style={{ 
          backgroundColor: 'rgba(108,99,255,0.08)', borderRadius: 16, padding: 16, marginVertical: 8,
          borderWidth: 1, borderColor: 'rgba(108,99,255,0.15)',
        }}>
          <Text style={{ color: '#fff', fontSize: 14, marginBottom: 12, textAlign: 'center' }}>
            🏆 Deneme sınavını tamamladı!
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: '#4ECDC4', fontSize: 28, fontWeight: 'bold' }}>{correct}</Text>
              <Text style={{ color: '#888', fontSize: 12 }}>Doğru ✅</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: '#FF6B6B', fontSize: 28, fontWeight: 'bold' }}>{wrong}</Text>
              <Text style={{ color: '#888', fontSize: 12 }}>Yanlış ❌</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: '#FFE66D', fontSize: 28, fontWeight: 'bold' }}>{empty}</Text>
              <Text style={{ color: '#888', fontSize: 12 }}>Boş ➖</Text>
            </View>
          </View>
          {/* Progress bar */}
          <View style={{ height: 8, backgroundColor: '#1a1a2e', borderRadius: 4, overflow: 'hidden', flexDirection: 'row' }}>
            <View style={{ width: `${percentage}%`, backgroundColor: '#4ECDC4', borderRadius: 4 }} />
          </View>
          <Text style={{ color: '#888', fontSize: 11, textAlign: 'center', marginTop: 6 }}>
            Başarı: %{percentage}{time ? ` • ⏱ ${time}` : ''}
          </Text>
        </View>

        {post.content && (
          <SmartText text={post.content} style={styles.postContent} />
        )}

        {renderPostActions(post)}
        {expandedComments.includes(post.id) && renderComments(post)}
      </View>
    );
  };

  // ─── Post Actions ────────────────────────
  const renderPostActions = (post: Post) => (
    <View style={styles.postActions}>
      <TouchableOpacity style={styles.postAction} onPress={() => likePost(post.id)}>
        <Ionicons
          name={post.isLiked ? 'heart' : 'heart-outline'}
          size={22}
          color={post.isLiked ? '#FF6B6B' : '#777'}
        />
        <Text style={[styles.postActionText, post.isLiked && styles.postActionTextLiked]}>
          {post.likesCount}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.postAction} onPress={() => toggleComments(post.id)}>
        <Ionicons name="chatbubble-outline" size={20} color="#777" />
        <Text style={styles.postActionText}>{post.commentsCount || 0}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.postAction}>
        <Ionicons name="share-social-outline" size={20} color="#777" />
      </TouchableOpacity>
    </View>
  );

  // ─── Comments Section ────────────────────
  const renderComments = (post: Post) => (
    <View style={styles.commentSection}>
      {(post.comments || []).map(comment => (
        <View key={comment.id} style={styles.commentItem}>
          <TouchableOpacity onPress={() => handleUserAction(comment.author)}>
            <View style={styles.commentAvatar}>
              <Text style={styles.commentAvatarText}>{comment.author.username[0]}</Text>
            </View>
          </TouchableOpacity>
          <View style={[styles.commentBubble, { flex: 1 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => handleUserAction(comment.author)}>
                <Text style={styles.commentUsername}>{comment.author.username}</Text>
              </TouchableOpacity>
              {isMyComment(comment) && (
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity onPress={() => {
                    setEditingCommentId(comment.id);
                    setEditingCommentText(comment.content);
                    setEditingCommentPostId(post.id);
                  }}>
                    <Ionicons name="pencil" size={13} color="#6C63FF" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeleteComment(post.id, comment.id)}>
                    <Ionicons name="trash" size={13} color="#FF6B6B" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
            {editingCommentId === comment.id ? (
              <View style={{ marginTop: 4 }}>
                <TextInput
                  style={{ color: '#fff', backgroundColor: '#1a1a2e', borderRadius: 8, padding: 8, fontSize: 13, borderWidth: 1, borderColor: '#6C63FF' }}
                  value={editingCommentText}
                  onChangeText={setEditingCommentText}
                  autoFocus
                  multiline
                />
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 6, justifyContent: 'flex-end' }}>
                  <TouchableOpacity onPress={() => setEditingCommentId(null)}>
                    <Text style={{ color: '#888', fontSize: 12 }}>İptal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleSaveEditComment}>
                    <Text style={{ color: '#6C63FF', fontSize: 12, fontWeight: 'bold' }}>Kaydet</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <SmartText text={comment.content} style={styles.commentText} />
            )}
          </View>
        </View>
      ))}
      <View style={styles.commentInputRow}>
        <TextInput
          style={styles.commentInput}
          placeholder="Yorum yaz..."
          placeholderTextColor="#555"
          value={commentTexts[post.id] || ''}
          onChangeText={text => setCommentTexts(prev => ({ ...prev, [post.id]: text }))}
        />
        <TouchableOpacity
          style={styles.commentSendBtn}
          onPress={() => {
            if (commentTexts[post.id]?.trim()) {
              commentOnPost(post.id, commentTexts[post.id]);
              setCommentTexts(prev => ({ ...prev, [post.id]: '' }));
            }
          }}
        >
          <Ionicons name="send" size={14} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPostCard = (post: Post) => {
    if (post.type === 'EXAM_RESULT') {
      return renderExamResultCard(post);
    }

    return (
      <View key={post.id} style={styles.postCard}>
        <TouchableOpacity 
          style={styles.postHeader}
          onPress={() => handleUserAction(post.author)}
          activeOpacity={0.7}
        >
          <View style={[styles.postAvatar, { backgroundColor: getAvatarColor(post.author.username) }]}>
            <Text style={styles.postAvatarText}>{post.author.username[0]}</Text>
          </View>
          <View style={styles.flex1}>
            <Text style={styles.postUsername}>{post.author.username}</Text>
            <Text style={styles.postTime}>{getTimeAgo(post.createdAt)}</Text>
          </View>
          {renderPostMenu(post)}
        </TouchableOpacity>

        {editingPostId === post.id ? (
          <View style={{ marginVertical: 8 }}>
            <TextInput
              style={{ color: '#fff', backgroundColor: '#1a1a2e', borderRadius: 12, padding: 12, fontSize: 14, borderWidth: 1, borderColor: '#6C63FF', minHeight: 60 }}
              value={editingPostText}
              onChangeText={setEditingPostText}
              multiline
              autoFocus
            />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8, justifyContent: 'flex-end' }}>
              <TouchableOpacity onPress={() => setEditingPostId(null)} style={{ paddingHorizontal: 16, paddingVertical: 6, borderRadius: 8, backgroundColor: '#2a2a3e' }}>
                <Text style={{ color: '#888' }}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveEditPost} style={{ paddingHorizontal: 16, paddingVertical: 6, borderRadius: 8, backgroundColor: '#6C63FF' }}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <SmartText text={post.content} style={styles.postContent} />
        )}

        {renderPostActions(post)}
        {expandedComments.includes(post.id) && renderComments(post)}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex1}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView 
          style={styles.flex1} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoadingPosts} onRefresh={fetchPosts} tintColor="#6C63FF" colors={['#6C63FF']} />
          }
          {...panHandlers}
      >
        <View style={styles.feedSearchContainer}>
           <View style={styles.feedSearchInner}>
               <Ionicons name="search" size={18} color="#888" />
               <TextInput 
                  style={styles.feedSearchInput}
                  placeholder="Gönderilerde ara..."
                  placeholderTextColor="#888"
                  value={feedSearchQuery}
                  onChangeText={setFeedSearchQuery}
               />
           </View>
           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hashtagList}>
              {TRENDING_HASHTAGS.map(tag => (
                  <TouchableOpacity 
                     key={tag} 
                     style={[
                         styles.hashtagPill, 
                         { backgroundColor: activeHashtag === tag ? '#6C63FF' : 'rgba(255,255,255,0.03)' }
                     ]}
                     onPress={() => setActiveHashtag(activeHashtag === tag ? null : tag)}
                  >
                      <Text style={[styles.hashtagText, { color: activeHashtag === tag ? '#fff' : '#aaa' }]}>{tag}</Text>
                  </TouchableOpacity>
              ))}
           </ScrollView>
        </View>

        <TouchableOpacity
          style={styles.createPostContainer}
          onPress={() => setShowCreatePost(true)}
          activeOpacity={0.7}
        >
          <View style={[styles.createPostAvatar, { backgroundColor: '#6C63FF' }]}>
            <Text style={styles.postAvatarText}>{user?.username?.[0] || 'K'}</Text>
          </View>
          <View style={styles.createPostInput}>
            <Text style={{ color: '#666', fontSize: 14 }}>Ne düşünüyorsun?</Text>
          </View>
        </TouchableOpacity>

        {isLoadingPosts && posts.length === 0 ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#6C63FF" />
            <Text style={{ color: '#666', marginTop: 12 }}>Gönderiler yükleniyor...</Text>
          </View>
        ) : filteredPosts.length > 0 ? (
          filteredPosts.map(post => renderPostCard(post))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="newspaper-outline" size={48} color="#333" />
            <Text style={styles.emptyStateText}>Henüz gönderi yok.</Text>
            <Text style={{ color: '#666', marginTop: 4 }}>İlk gönderiyi sen paylaş! 🎉</Text>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showCreatePost} animationType="slide" transparent>
        <View style={styles.createPostModal}>
          <KeyboardAvoidingView
            style={{ flex: 1, justifyContent: 'flex-end' }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={styles.createPostModalContent}>
              <View style={styles.createPostModalHeader}>
                <TouchableOpacity onPress={() => setShowCreatePost(false)}>
                   <Ionicons name="close" size={28} color="#777" />
                </TouchableOpacity>
                <Text style={styles.createPostModalTitle}>Yeni Gönderi</Text>
                <TouchableOpacity 
                  style={[styles.publishBtn, { opacity: !newPostText.trim() || isPosting ? 0.5 : 1 }]} 
                  onPress={handleCreatePost} 
                  disabled={!newPostText.trim() || isPosting}
                >
                  {isPosting ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.publishBtnText}>Paylaş</Text>
                  )}
                </TouchableOpacity>
              </View>
              <TextInput 
                 style={styles.newPostInput} 
                 placeholder="Ne düşünüyorsun?" 
                 placeholderTextColor="#555" 
                 value={newPostText} 
                 onChangeText={setNewPostText} 
                 multiline 
                 autoFocus 
              />
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
