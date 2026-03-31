import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Post, useSocial } from '../../context/SocialContext';
import { socialStyles as styles } from '../../styles/social.styles';
import { getAvatarColor, getTimeAgo } from './SocialUtils';

export const TRENDING_HASHTAGS = ['#kpss', '#yargı', '#tarih', '#matematik', '#coğrafya'];

interface FeedTabProps {
  panHandlers?: any;
}

export default function FeedTab({ panHandlers }: FeedTabProps) {
  const { user } = useAuth();
  const { posts, createPost, likePost, commentOnPost, editPost, editComment } = useSocial();

  const [feedSearchQuery, setFeedSearchQuery] = useState('');
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);

  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | null>(null);

  const [commentTexts, setCommentTexts] = useState<{ [key: string]: string }>({});
  const [expandedComments, setExpandedComments] = useState<string[]>([]);

  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingPostText, setEditingPostText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  const handleCreatePost = () => {
    if (newPostText.trim()) {
      createPost(newPostText, newPostImage || undefined);
      setNewPostText('');
      setNewPostImage(null);
      setShowCreatePost(false);
    }
  };

  const handlePickPostImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      setNewPostImage(result.assets[0].uri);
    }
  };

  const toggleComments = (postId: string) => {
    setExpandedComments(prev =>
      prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
    );
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.content.toLowerCase().includes(feedSearchQuery.toLowerCase());
    const matchesHashtag = activeHashtag ? post.content.toLowerCase().includes(activeHashtag) : true;
    return matchesSearch && matchesHashtag;
  });

  const renderPostCard = (post: Post) => (
    <View key={post.id} style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={[styles.postAvatar, { backgroundColor: getAvatarColor(post.username) }]}>
          <Text style={styles.postAvatarText}>{post.username[0]}</Text>
        </View>
        <View style={styles.flex1}>
          <Text style={styles.postUsername}>{post.username}</Text>
          <Text style={styles.postTime}>{getTimeAgo(post.createdAt)}</Text>
        </View>
        {post.userId === (user?.id || 'me') ? (
          <TouchableOpacity onPress={() => { setEditingPostId(post.id); setEditingPostText(post.content); }}>
            <Ionicons name="pencil" size={18} color="#555" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity>
            <Ionicons name="ellipsis-horizontal" size={20} color="#555" />
          </TouchableOpacity>
        )}
      </View>

      {editingPostId === post.id ? (
        <View style={styles.editContainer}>
            <TextInput 
               style={styles.editInput}
               value={editingPostText}
               onChangeText={setEditingPostText}
               multiline
               autoFocus
            />
            <View style={styles.editActions}>
               <TouchableOpacity onPress={() => setEditingPostId(null)}>
                  <Text style={styles.cancelText}>İptal</Text>
               </TouchableOpacity>
               <TouchableOpacity onPress={() => {
                   if (editingPostText.trim()) {
                       editPost(post.id, editingPostText);
                       setEditingPostId(null);
                   }
               }}>
                  <Text style={styles.saveText}>Kaydet</Text>
               </TouchableOpacity>
            </View>
        </View>
      ) : (
        <Text style={styles.postContent}>{post.content}</Text>
      )}

      {post.image && (
        <Image source={{ uri: post.image }} style={styles.postImage} resizeMode="cover" />
      )}

      <View style={styles.postActions}>
        <TouchableOpacity style={styles.postAction} onPress={() => likePost(post.id)}>
          <Ionicons
            name={post.isLiked ? 'heart' : 'heart-outline'}
            size={22}
            color={post.isLiked ? '#FF6B6B' : '#777'}
          />
          <Text style={[styles.postActionText, post.isLiked && styles.postActionTextLiked]}>
            {post.likes}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.postAction} onPress={() => toggleComments(post.id)}>
          <Ionicons name="chatbubble-outline" size={20} color="#777" />
          <Text style={styles.postActionText}>{post.comments.length}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="share-social-outline" size={20} color="#777" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="bookmark-outline" size={20} color="#777" />
        </TouchableOpacity>
      </View>

      {expandedComments.includes(post.id) && (
        <View style={styles.commentSection}>
          {post.comments.map(comment => (
            <View key={comment.id} style={styles.commentItem}>
              <View style={styles.commentAvatar}>
                <Text style={styles.commentAvatarText}>{comment.username[0]}</Text>
              </View>
              <View style={styles.commentBubble}>
                <View style={styles.rowBetween}>
                    <Text style={styles.commentUsername}>{comment.username}</Text>
                    {comment.userId === (user?.id || 'me') && (
                        <TouchableOpacity onPress={() => { setEditingCommentId(comment.id); setEditingCommentText(comment.text); }}>
                            <Ionicons name="pencil" size={14} color="#777" />
                        </TouchableOpacity>
                    )}
                </View>
                
                {editingCommentId === comment.id ? (
                   <View style={styles.mt10}>
                      <TextInput 
                         style={styles.editCommentInput}
                         value={editingCommentText}
                         onChangeText={setEditingCommentText}
                         autoFocus
                         multiline
                      />
                      <View style={styles.editActionsSmall}>
                         <TouchableOpacity onPress={() => setEditingCommentId(null)}>
                            <Text style={styles.cancelTextSmall}>İptal</Text>
                         </TouchableOpacity>
                         <TouchableOpacity onPress={() => {
                             if (editingCommentText.trim()) {
                                 editComment(post.id, comment.id, editingCommentText);
                                 setEditingCommentId(null);
                             }
                         }}>
                            <Text style={styles.saveTextSmall}>Kaydet</Text>
                         </TouchableOpacity>
                      </View>
                   </View>
                ) : (
                   <Text style={styles.commentText}>{comment.text}</Text>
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
      )}
    </View>
  );

  return (
    <>
      <ScrollView 
          style={styles.flex1} 
          showsVerticalScrollIndicator={false}
          {...panHandlers}
      >
        <View style={styles.feedSearchContainer}>
           <View style={styles.feedSearchInner}>
               <Ionicons name="search" size={18} color="#888" />
               <TextInput 
                  style={styles.feedSearchInput}
                  placeholder="Gönderilerde ara... (Örn: yargı)"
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
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>
              {user?.username?.[0] || 'K'}
            </Text>
          </View>
          <View style={styles.createPostInput}>
            <Text style={{ color: '#666', fontSize: 14 }}>Ne düşünüyorsun?</Text>
          </View>
          <TouchableOpacity style={styles.createPostImageBtn}>
            <Ionicons name="image-outline" size={20} color="#4ECDC4" />
          </TouchableOpacity>
        </TouchableOpacity>
        
        {filteredPosts.length > 0 ? (
          filteredPosts.map(post => renderPostCard(post))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Gönderi bulunamadı.</Text>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showCreatePost} animationType="slide" transparent>
        <View style={styles.createPostModal}>
          <View style={styles.createPostModalContent}>
            <View style={styles.createPostModalHeader}>
              <TouchableOpacity onPress={() => setShowCreatePost(false)}>
                 <Ionicons name="close" size={28} color="#777" />
              </TouchableOpacity>
              <Text style={styles.createPostModalTitle}>Yeni Gönderi</Text>
              <TouchableOpacity style={styles.publishBtn} onPress={handleCreatePost} disabled={!newPostText.trim()}>
                <Text style={styles.publishBtnText}>Paylaş</Text>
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
            {newPostImage && (
              <View style={styles.imagePreviewContainer}>
                 <Image source={{ uri: newPostImage }} style={styles.imagePreview} />
                 <TouchableOpacity style={styles.removeImageBtn} onPress={() => setNewPostImage(null)}>
                    <Ionicons name="close" size={20} color="#fff" />
                 </TouchableOpacity>
              </View>
            )}
            <View style={styles.newPostActions}>
              <TouchableOpacity style={styles.newPostActionBtn} onPress={handlePickPostImage}>
                 <Ionicons name="image-outline" size={20} color="#4ECDC4" />
                 <Text style={styles.newPostActionText}>Fotoğraf</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
