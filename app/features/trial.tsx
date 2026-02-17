
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGamification } from "../../hooks/useGamification";
import { featureStyles as styles } from "../../styles/feature.styles";

export default function TrialScreen() {
    const router = useRouter();
    const [mockQuestions, setMockQuestions] = useState([
        { id: 1, question: "Aşağıdakilerden hangisi Türkiye'nin en yüksek dağıdır?", options: ["Erciyes", "Ağrı", "Süphan", "Uludağ"], correct: "Ağrı" },
        { id: 2, question: "Hangi yıl Türkiye NATO'ya üye olmuştur?", options: ["1950", "1952", "1955", "1960"], correct: "1952" },
        // Add more mock data...
    ]);

    const { updateProgress } = useGamification();

    const handleAnswer = (questionId: number, option: string) => {
        const q = mockQuestions.find(m => m.id === questionId);
        if (q && q.correct === option) {
            updateProgress('SOLVE_QUESTION', 1);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Deneme Çöz</Text>
            </View>
            <ScrollView style={styles.content}>
                {mockQuestions.map((q, index) => (
                    <View key={q.id} style={styles.card}>
                        <Text style={styles.questionTitle}>Soru {index + 1}</Text>
                        <Text style={styles.questionText}>{q.question}</Text>
                        <View style={styles.options}>
                            {q.options.map((opt, i) => (
                                <TouchableOpacity 
                                    key={i} 
                                    style={styles.optionButton}
                                    onPress={() => handleAnswer(q.id, opt)}
                                >
                                    <Text style={styles.optionText}>{opt}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

