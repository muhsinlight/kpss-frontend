
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Modal, Text, TextInput, TouchableOpacity, View } from "react-native";
import { usePomodoro } from "../../context/PomodoroContext";
import { useGamification } from "../../hooks/useGamification";
import { pomodoroStyles as styles } from "../../styles/pomodoro.styles";

export default function PomodoroScreen() {
    const router = useRouter();
    const { timeLeft, isActive, progress, startTimer, pauseTimer, resetTimer, totalDuration, isLoading } = usePomodoro();
    const { updateProgress } = useGamification();

    const [modalVisible, setModalVisible] = useState(false);
    const [customH, setCustomH] = useState('0');
    const [customM, setCustomM] = useState('25');

    if (isLoading) return null;

    React.useEffect(() => {
        if (timeLeft === 0 && !isActive) {
            const durationInMinutes = Math.round(totalDuration / 60);
            if (durationInMinutes > 0) {
                updateProgress('STUDY_DURATION', durationInMinutes);
            }
        }
    }, [timeLeft, isActive]);
    
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;
    
    const toggleTimer = () => {
        if (isActive) pauseTimer();
        else startTimer();
    };

    const applyCustom = () => {
        const h = parseInt(customH) || 0;
        const m = parseInt(customM) || 0;
        const total = (h * 3600) + (m * 60);
        if (total > 0) {
            resetTimer(total);
            setModalVisible(false);
        }
    };

    const progressPercent = Math.round(progress * 100);

    const timeDisplay = hours > 0 
        ? `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        : `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    return (
        <View style={styles.container}>
            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Süre Ayarla</Text>
                        <View style={styles.modalInputRow}>
                            <View style={styles.modalInputGroup}>
                                <TextInput
                                    style={styles.modalInput}
                                    value={customH}
                                    onChangeText={setCustomH}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                    selectTextOnFocus
                                />
                                <Text style={styles.modalInputLabel}>saat</Text>
                            </View>
                            <Text style={styles.modalColon}>:</Text>
                            <View style={styles.modalInputGroup}>
                                <TextInput
                                    style={styles.modalInput}
                                    value={customM}
                                    onChangeText={setCustomM}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                    selectTextOnFocus
                                />
                                <Text style={styles.modalInputLabel}>dakika</Text>
                            </View>
                        </View>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
                                <Text style={styles.modalCancelText}>Vazgeç</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalApply} onPress={applyCustom}>
                                <Text style={styles.modalApplyText}>Uygula</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Pomodoro</Text>
                {isActive && (
                    <View style={styles.activeBadge}>
                        <Text style={styles.activeBadgeText}>AKTİF</Text>
                    </View>
                )}
            </View>
            
            <View style={styles.timerContainer}>
                <View style={styles.progressRing}>
                    <Text style={styles.timer}>{timeDisplay}</Text>
                    <Text style={styles.progressPercent}>{progressPercent}%</Text>
                </View>
                
                <View style={styles.controls}>
                    <TouchableOpacity onPress={toggleTimer} style={[styles.controlButton, isActive && styles.pauseButton]}>
                        <Ionicons name={isActive ? "pause" : "play"} size={48} color="#FFF" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => resetTimer()} style={styles.resetButton}>
                        <Ionicons name="refresh" size={24} color="#FFF" />
                    </TouchableOpacity>
                </View>
            </View>

            {!isActive && (
                <View style={styles.presetsContainer}>
                    <View style={styles.presetsRow}>
                        {[15, 25, 45, 60, 90, 120].map(dur => (
                            <TouchableOpacity 
                                key={dur} 
                                style={[styles.presetButton, timeLeft === dur * 60 && styles.presetActive]}
                                onPress={() => resetTimer(dur * 60)}
                            >
                                <Text style={[styles.presetText, timeLeft === dur * 60 && styles.presetTextActive]}>
                                    {dur >= 60 ? `${dur / 60} sa` : `${dur} dk`}
                                </Text>
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity 
                            style={[styles.presetButton, { borderColor: '#6C63FF' }]}
                            onPress={() => setModalVisible(true)}
                        >
                            <Text style={[styles.presetText, { color: '#6C63FF' }]}>Özel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
}
