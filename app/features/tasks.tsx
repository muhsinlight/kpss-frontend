
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useGamification } from '../../hooks/useGamification';
import { featureStyles as styles } from '../../styles/feature.styles';

interface CustomTask {
    id: string;
    title: string;
    completed: boolean;
}

export default function TasksScreen() {
    const router = useRouter();
    const { goals, isLoading, updateProgress, userStats } = useGamification();
    const [customTasks, setCustomTasks] = useState<CustomTask[]>([]);
    const [newTaskText, setNewTaskText] = useState('');
    const [showInput, setShowInput] = useState(false);

    const handleCompleteGoal = async (goal: any) => {
        if (goal.isCompleted) return;

        const amount = goal.target - goal.current;
        const results = await updateProgress(goal.type, amount);
        
        if (results && results.length > 0) {
            const lastResult = results[0];
            Alert.alert(
                'Görev Tamamlandı! 🎉',
                `${lastResult.description}\n\n✨ ${lastResult.rewards.xp} XP\n💰 ${lastResult.rewards.points} Puan`
            );
        }
    };

    const addCustomTask = () => {
        if (newTaskText.trim()) {
            setCustomTasks(prev => [
                ...prev,
                { id: Date.now().toString(), title: newTaskText.trim(), completed: false }
            ]);
            setNewTaskText('');
            setShowInput(false);
        }
    };

    const toggleCustomTask = (id: string) => {
        setCustomTasks(prev =>
            prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
        );
    };

    const deleteCustomTask = (id: string) => {
        setCustomTasks(prev => prev.filter(t => t.id !== id));
    };

    // Build combined list with section headers
    type ListItem =
        | { type: 'sectionHeader'; title: string; key: string }
        | { type: 'goal'; data: any; key: string }
        | { type: 'custom'; data: CustomTask; key: string }
        | { type: 'addButton'; key: string };

    const listData: ListItem[] = [];

    // Daily goals section
    if (goals.length > 0) {
        listData.push({ type: 'sectionHeader', title: '🎯 Günlük Görevler', key: 'header-daily' });
        goals.forEach(g => listData.push({ type: 'goal', data: g, key: `goal-${g.id}` }));
    }

    // Custom tasks section
    listData.push({ type: 'sectionHeader', title: '📝 Kendi Görevlerin', key: 'header-custom' });
    customTasks.forEach(t => listData.push({ type: 'custom', data: t, key: `custom-${t.id}` }));
    listData.push({ type: 'addButton', key: 'add-button' });

    const renderItem = ({ item }: { item: ListItem }) => {
        switch (item.type) {
            case 'sectionHeader':
                return (
                    <Text style={styles.sectionHeader}>{item.title}</Text>
                );

            case 'goal':
                return (
                    <TouchableOpacity 
                        style={[styles.taskItem, item.data.isCompleted && styles.completedTaskItem]} 
                        onPress={() => handleCompleteGoal(item.data)}
                        disabled={item.data.isCompleted}
                    >
                        <View style={styles.checkButton}>
                            <Ionicons 
                                name={item.data.isCompleted ? "checkmark-circle" : "ellipse-outline"} 
                                size={28} 
                                color={item.data.isCompleted ? "#4ECDC4" : "#666"} 
                            />
                        </View>
                        <View style={styles.taskInfo}>
                            <Text style={[styles.taskText, item.data.isCompleted && styles.completedText]}>
                                {item.data.description}
                            </Text>
                            <View style={styles.progressRow}>
                                <View style={styles.miniProgressBg}>
                                    <View style={[styles.miniProgressFill, { width: `${Math.min(100, (item.data.current / item.data.target) * 100)}%` }]} />
                                </View>
                                <Text style={styles.progressText}>{item.data.current}/{item.data.target}</Text>
                            </View>
                            <Text style={styles.rewardText}>
                                ✨ {item.data.xpReward} XP • 💰 {item.data.pointReward} Puan
                            </Text>
                        </View>
                        {!item.data.isCompleted && (
                            <Ionicons name="chevron-forward" size={20} color="#999" />
                        )}
                    </TouchableOpacity>
                );

            case 'custom':
                return (
                    <View style={[styles.taskItem, item.data.completed && styles.completedTaskItem]}>
                        <TouchableOpacity 
                            style={styles.checkButton} 
                            onPress={() => toggleCustomTask(item.data.id)}
                        >
                            <Ionicons 
                                name={item.data.completed ? "checkmark-circle" : "ellipse-outline"} 
                                size={28} 
                                color={item.data.completed ? "#4ECDC4" : "#666"} 
                            />
                        </TouchableOpacity>
                        <Text style={[styles.taskText, { flex: 1 }, item.data.completed && styles.completedText]}>
                            {item.data.title}
                        </Text>
                        <TouchableOpacity onPress={() => deleteCustomTask(item.data.id)} style={{ padding: 4 }}>
                            <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
                        </TouchableOpacity>
                    </View>
                );

            case 'addButton':
                return showInput ? (
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Görev adı yaz..."
                            placeholderTextColor="#666"
                            value={newTaskText}
                            onChangeText={setNewTaskText}
                            onSubmitEditing={addCustomTask}
                            autoFocus
                        />
                        <TouchableOpacity style={styles.addButton} onPress={addCustomTask}>
                            <Ionicons name="checkmark" size={24} color="#FFF" />
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.addButton, { backgroundColor: '#FF6B6B' }]} 
                            onPress={() => { setShowInput(false); setNewTaskText(''); }}
                        >
                            <Ionicons name="close" size={24} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity 
                        style={styles.addTaskButton} 
                        onPress={() => setShowInput(true)}
                    >
                        <Ionicons name="add-circle-outline" size={24} color="#6C63FF" />
                        <Text style={styles.addTaskText}>Yeni görev ekle</Text>
                    </TouchableOpacity>
                );

            default:
                return null;
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Görevlerim</Text>
            </View>

            <View style={styles.statsHeader}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>⚡ {userStats.level}</Text>
                    <Text style={styles.statLabel}>Seviye</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>✨ {userStats.xp}</Text>
                    <Text style={styles.statLabel}>XP</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>💰 {userStats.rewardPoints}</Text>
                    <Text style={styles.statLabel}>Puan</Text>
                </View>
            </View>

            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <FlatList
                    data={listData}
                    keyExtractor={item => item.key}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </View>
    );
}
