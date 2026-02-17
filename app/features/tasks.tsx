
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { featureStyles as styles } from '../../styles/feature.styles';

export default function TasksScreen() {
    const router = useRouter();
    const [tasks, setTasks] = useState([
        { id: '1', title: 'Tarih Konu Tekrarı', completed: false },
        { id: '2', title: 'Matematik 20 Soru', completed: true },
        { id: '3', title: 'Coğrafya Harita Çalışması', completed: false },
    ]);
    const [newTask, setNewTask] = useState('');

    const addTask = () => {
        if (newTask.trim()) {
            setTasks([...tasks, { id: Date.now().toString(), title: newTask, completed: false }]);
            setNewTask('');
        }
    };

    const toggleTask = (id: string) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const deleteTask = (id: string) => {
        setTasks(tasks.filter(t => t.id !== id));
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Görevlerim</Text>
            </View>

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Yeni görev ekle..."
                    placeholderTextColor="#999"
                    value={newTask}
                    onChangeText={setNewTask}
                />
                <TouchableOpacity style={styles.addButton} onPress={addTask}>
                    <Ionicons name="add" size={24} color="#FFF" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={tasks}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <View style={styles.taskItem}>
                        <TouchableOpacity onPress={() => toggleTask(item.id)} style={styles.checkButton}>
                            <Ionicons 
                                name={item.completed ? "checkbox" : "square-outline"} 
                                size={24} 
                                color={item.completed ? "#4ECDC4" : "#666"} 
                            />
                        </TouchableOpacity>
                        <Text style={[styles.taskText, item.completed && styles.completedText]}>
                            {item.title}
                        </Text>
                        <TouchableOpacity onPress={() => deleteTask(item.id)}>
                            <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
                        </TouchableOpacity>
                    </View>
                )}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
}

