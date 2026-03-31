import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { homeStyles as styles } from '../../styles/home.styles';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ProfileModal({ visible, onClose }: ProfileModalProps) {
  const { user, signOut } = useAuth();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.flex1} onPress={onClose} />
        <View style={styles.profileMenu}>
           <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
             <Ionicons name="close-circle" size={32} color={RedesignColors.textMuted} />
           </TouchableOpacity>
              <View style={styles.profileHeader}>
               <View style={styles.profileAvatar}>
                 <Ionicons name="person" size={46} color={RedesignColors.accent} />
               </View>
               <Text style={styles.profileUsername}>{user?.username || 'test'}</Text>
               <Text style={styles.profileStatus}>Premium Üye ✨</Text>
             </View>

            <TouchableOpacity 
              style={styles.profileLogoutBtn} 
              onPress={() => { onClose(); signOut(); }}
            >
              <View style={styles.profileLogoutIconWrap}>
                <Ionicons name="log-out-outline" size={24} color="#FF6B6B" />
              </View>
              <Text style={styles.profileLogoutText}>Çıkış Yap</Text>
            </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
