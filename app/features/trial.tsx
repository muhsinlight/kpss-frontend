
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { RedesignColors } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useGamification } from "../../hooks/useGamification";
import { featureStyles as styles } from "../../styles/feature.styles";

interface Question {
    id: number;
    question: string;
    options: string[] | string; // backend might send string JSON
    correctAnswer: string;
}

export default function TrialScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { updateProgress } = useGamification();

    const [questions, setQuestions] = useState<Question[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [answers, setAnswers] = useState<{ [key: number]: string }>({});
    const [showResults, setShowResults] = useState(false);
    const [score, setScore] = useState({ correct: 0, wrong: 0, total: 0 });

    useEffect(() => {
        fetchTrialData();
    }, []);

    const fetchTrialData = async () => {
        try {
            // Try to fetch from backend
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/trial-exams/1`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.questions && data.questions.length > 0) {
                    setQuestions(data.questions);
                    setIsLoading(false);
                    return;
                }
            }
            
            // Fallback to mock data if backend fails/is empty
            setQuestions([
                { id: 1, question: "Aşağıdakilerden hangisi Türkiye'nin en yüksek dağıdır?", options: ["Erciyes", "Ağrı", "Süphan", "Uludağ"], correctAnswer: "Ağrı" },
                { id: 2, question: "Hangi yıl Türkiye NATO'ya üye olmuştur?", options: ["1950", "1952", "1955", "1960"], correctAnswer: "1952" },
                { id: 3, question: "Türkiye Cumhuriyeti'nin ilk Cumhurbaşkanı kimdir?", options: ["İsmet İnönü", "Celal Bayar", "Mustafa Kemal Atatürk", "Adnan Menderes"], correctAnswer: "Mustafa Kemal Atatürk" },
                { id: 4, question: "Dünyanın yedi harikasından biri olan Halikarnas Mozolesi hangi ilimizdedir?", options: ["İzmir", "Aydın", "Muğla", "Antalya"], correctAnswer: "Muğla" },
                { id: 5, question: "İstiklal Marşı hangi yıl kabul edilmiştir?", options: ["1920", "1921", "1922", "1923"], correctAnswer: "1921" }
            ]);
        } catch (error) {
            console.error('Fetch trial error:', error);
            // Fallback on error too
            setQuestions([
                { id: 1, question: "Aşağıdakilerden hangisi Türkiye'nin en yüksek dağıdır?", options: ["Erciyes", "Ağrı", "Süphan", "Uludağ"], correctAnswer: "Ağrı" },
                { id: 2, question: "Hangi yıl Türkiye NATO'ya üye olmuştur?", options: ["1950", "1952", "1955", "1960"], correctAnswer: "1952" }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAnswer = (questionId: number, option: string) => {
        if (showResults) return;
        setAnswers(prev => ({ ...prev, [questionId]: option }));
    };

    const finishExam = () => {
        if (Object.keys(answers).length < questions.length) {
            Alert.alert("Eksik Sorular", "Bütün soruları cevaplamadınız. Yine de bitirmek istiyor musunuz?", [
                { text: "Hayır", style: "cancel" },
                { text: "Evet", onPress: calculateScore }
            ]);
        } else {
            calculateScore();
        }
    };

    const calculateScore = async () => {
        let correct = 0;
        let wrong = 0;

        questions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) {
                correct++;
            } else if (answers[q.id]) {
                wrong++;
            }
        });

        setScore({ correct, wrong, total: questions.length });
        setShowResults(true);

        // Update gamification
        if (correct > 0) {
            updateProgress('SOLVE_QUESTION', correct);
        }
    };

    if (isLoading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={RedesignColors.accent} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Deneme Çöz</Text>
                {!showResults && (
                    <TouchableOpacity style={styles.finishButton} onPress={finishExam}>
                        <Text style={styles.finishButtonText}>Bitir</Text>
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {showResults && (
                    <View style={styles.resultsCard}>
                        <Text style={styles.resultsTitle}>Sınav Sonucu</Text>
                        <View style={styles.resultsRow}>
                            <View style={styles.resultItem}>
                                <Text style={styles.resultValue}>{score.correct}</Text>
                                <Text style={styles.resultLabel}>Doğru</Text>
                            </View>
                            <View style={styles.resultItem}>
                                <Text style={styles.resultValue}>{score.wrong}</Text>
                                <Text style={styles.resultLabel}>Yanlış</Text>
                            </View>
                            <View style={styles.resultItem}>
                                <Text style={styles.resultValue}>{score.total - score.correct - score.wrong}</Text>
                                <Text style={styles.resultLabel}>Boş</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.retryButton} onPress={() => {
                            setAnswers({});
                            setShowResults(false);
                        }}>
                            <Text style={styles.retryButtonText}>Tekrar Çöz</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {questions.map((q, index) => {
                    const options = Array.isArray(q.options) ? q.options : JSON.parse(q.options as string);
                    const isAnswered = !!answers[q.id];
                    const userAnswer = answers[q.id];

                    return (
                        <View key={q.id} style={styles.card}>
                            <View style={styles.questionHeader}>
                                <Text style={styles.questionTitle}>Soru {index + 1}</Text>
                                {showResults && (
                                    <Ionicons 
                                        name={userAnswer === q.correctAnswer ? "checkmark-circle" : "close-circle"} 
                                        size={20} 
                                        color={userAnswer === q.correctAnswer ? "#4ECDC4" : "#FF6B6B"} 
                                    />
                                )}
                            </View>
                            <Text style={styles.questionText}>{q.question}</Text>
                            <View style={styles.options}>
                                {options.map((opt: string, i: number) => {
                                    const isSelected = userAnswer === opt;
                                    const isCorrect = q.correctAnswer === opt;
                                    
                                    let buttonStyle = {};
                                    if (showResults) {
                                        if (isCorrect) buttonStyle = { backgroundColor: 'rgba(78, 205, 196, 0.2)', borderColor: '#4ECDC4' };
                                        else if (isSelected) buttonStyle = { backgroundColor: 'rgba(255, 107, 107, 0.2)', borderColor: '#FF6B6B' };
                                    } else if (isSelected) {
                                        buttonStyle = { backgroundColor: 'rgba(108, 99, 255, 0.2)', borderColor: '#6C63FF' };
                                    }

                                    return (
                                        <TouchableOpacity 
                                            key={i} 
                                            style={[styles.optionButton, buttonStyle]}
                                            onPress={() => handleAnswer(q.id, opt)}
                                            disabled={showResults}
                                        >
                                            <Text style={[styles.optionText, isSelected && { color: '#FFF' }]}>{opt}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    );
                })}
                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}



