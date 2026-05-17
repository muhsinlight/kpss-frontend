import React from 'react';
import { Text, Linking, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SmartTextProps {
  text: string;
  style?: any;
}

const SmartText: React.FC<SmartTextProps> = ({ text, style }) => {
  if (!text) return null;

  // Regex to match URLs and Hashtags (including Turkish characters)
  const combinedRegex = /(https?:\/\/[^\s]+|#[a-z0-9ıiğüşöç]+)/gi;
  
  const parts = text.split(combinedRegex);

  return (
    <Text style={style}>
      {parts.map((part, index) => {
        // Check if part is a URL
        if (/^https?:\/\//i.test(part)) {
          const isYoutube = part.toLowerCase().includes('youtube.com') || part.toLowerCase().includes('youtu.be');
          
          return (
            <Text
              key={index}
              style={styles.link}
              onPress={() => Linking.openURL(part)}
            >
              {isYoutube && <Ionicons name="logo-youtube" size={13} color="#FF0000" />}
              {isYoutube ? ` ${part}` : part}
            </Text>
          );
        }
        
        // Check if part is a Hashtag
        if (/^#/i.test(part)) {
          return (
            <Text key={index} style={styles.hashtag}>
              {part}
            </Text>
          );
        }

        // Plain text
        return part;
      })}
    </Text>
  );
};

const styles = StyleSheet.create({
  link: {
    color: '#6C63FF',
    textDecorationLine: 'underline',
  },
  hashtag: {
    color: '#6C63FF',
    fontWeight: '700',
  },
});

export default SmartText;
