import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { socialStyles as styles } from '../../styles/social.styles';
import { getAvatarColor, LEADERBOARD_DATA } from './SocialUtils';

interface LeaderboardTabProps {
  panHandlers?: any;
}

export default function LeaderboardTab({ panHandlers }: LeaderboardTabProps) {
  const { user } = useAuth();
  
  return (
    <ScrollView 
        style={styles.leaderboardContainer} 
        showsVerticalScrollIndicator={false}
        {...panHandlers}
    >
      <View style={styles.leaderboardHeader}>
        <Text style={styles.leaderboardTitle}>🏆 Liderlik Tablosu</Text>
        <Text style={styles.leaderboardSubtitle}>En çok deneme çözen öğrenciler</Text>
      </View>
      <View style={styles.podiumContainer}>
        <View style={styles.podiumItem}>
          <View style={[styles.podiumRank, styles.podiumRankSilver]}>
            <Text style={styles.podiumRankText}>2</Text>
          </View>
          <View style={[styles.podiumAvatar, { backgroundColor: getAvatarColor(LEADERBOARD_DATA[1].username) }]}>
            <Text style={styles.podiumAvatarText}>{LEADERBOARD_DATA[1].avatar}</Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{LEADERBOARD_DATA[1].username}</Text>
          <Text style={styles.podiumScore}>{LEADERBOARD_DATA[1].solvedCount}</Text>
          <View style={[styles.podiumBar, styles.podiumBarSilver]} />
        </View>
        <View style={[styles.podiumItem, styles.podiumFirst]}>
          <View style={[styles.podiumRank, styles.podiumRankGold]}>
            <Text style={styles.podiumRankText}>1</Text>
          </View>
          <View style={[styles.podiumAvatar, styles.podiumAvatarFirst, { backgroundColor: getAvatarColor(LEADERBOARD_DATA[0].username) }]}>
            <Text style={[styles.podiumAvatarText, styles.podiumAvatarTextFirst]}>{LEADERBOARD_DATA[0].avatar}</Text>
          </View>
          <Text style={[styles.podiumName, styles.podiumNameBold]} numberOfLines={1}>{LEADERBOARD_DATA[0].username}</Text>
          <Text style={styles.winnerBadge}>👑 Günün Birincisi</Text>
          <Text style={[styles.podiumScore, styles.podiumScoreWinner]}>{LEADERBOARD_DATA[0].solvedCount}</Text>
          <View style={[styles.podiumBar, styles.podiumBarGold]} />
        </View>
        <View style={styles.podiumItem}>
          <View style={[styles.podiumRank, styles.podiumRankBronze]}>
            <Text style={styles.podiumRankText}>3</Text>
          </View>
          <View style={[styles.podiumAvatar, { backgroundColor: getAvatarColor(LEADERBOARD_DATA[2].username) }]}>
            <Text style={styles.podiumAvatarText}>{LEADERBOARD_DATA[2].avatar}</Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{LEADERBOARD_DATA[2].username}</Text>
          <Text style={styles.podiumScore}>{LEADERBOARD_DATA[2].solvedCount}</Text>
          <View style={[styles.podiumBar, styles.podiumBarBronze]} />
        </View>
      </View>
      <View style={styles.leaderboardList}>
        {LEADERBOARD_DATA.slice(3).map((item, index) => (
          <View key={item.id} style={[styles.leaderboardItem, item.username === user?.username && styles.leaderboardItemHighlight]}>
            <View style={styles.leaderboardRank}>
              <Text style={styles.leaderboardRankText}>{index + 4}</Text>
            </View>
            <View style={[styles.leaderboardAvatar, { backgroundColor: getAvatarColor(item.username) }]}>
              <Text style={styles.leaderboardAvatarText}>{item.avatar}</Text>
            </View>
            <View style={styles.leaderboardInfo}>
              <Text style={styles.leaderboardName}>{item.username}</Text>
              <Text style={styles.leaderboardStat}>🔥 {item.streak} gün seri</Text>
            </View>
            <View style={styles.leaderboardPoints}>
              <Text style={styles.leaderboardPointsText}>{item.solvedCount}</Text>
              <Text style={styles.leaderboardPointsLabel}>deneme</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={styles.h30} />
    </ScrollView>
  );
}
