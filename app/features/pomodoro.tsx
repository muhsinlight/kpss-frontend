
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { pomodoroStyles as styles } from "../../styles/pomodoro.styles";

export default function PomodoroScreen() {
    const router = useRouter();
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);
    
    useEffect(() => {
        let interval: any = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
        }
        return () => clearInterval(interval!);
    }, [isActive, timeLeft]);
    
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Pomodoro</Text>
            </View>
            
            <View style={styles.timerContainer}>
                <Text style={styles.timer}>{`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}</Text>
                
                <View style={styles.controls}>
                    <TouchableOpacity onPress={() => setIsActive(!isActive)} style={styles.controlButton}>
                        <Ionicons name={isActive ? "pause" : "play"} size={48} color="#FFF" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setIsActive(false); setTimeLeft(25 * 60); }} style={styles.resetButton}>
                        <Ionicons name="refresh" size={24} color="#FFF" />
                    </TouchableOpacity>
                </View>
            </View>
            
            <View style={styles.instructionBox}>
                <Text style={styles.instructionTitle}>Nasıl Çalışır?</Text>
                <Text style={styles.instructionText}>• 25 dakika odaklanın.</Text>
                <Text style={styles.instructionText}>• 5 dakika mola verin.</Text>
                <Text style={styles.instructionText}>• 4 turdan sonra uzun mola.</Text>
            </View>
        </View>
    );
}

