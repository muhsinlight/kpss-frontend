import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { RedesignColors } from "../../constants/theme";
import { FALLBACK_QUESTIONS } from "../../constants/fallbackQuestions";
import { useAuth } from "../../context/AuthContext";
import { useGamification } from "../../hooks/useGamification";
import { useSocial } from "../../context/SocialContext";
import { featureStyles as styles } from "../../styles/feature.styles";
import { parseAndRepair, shuffleArray } from "../../utils/parseOptions";
import QuestionCard, { Question } from "../../components/trial/QuestionCard";
import ResultsCard from "../../components/trial/ResultsCard";


export default function TrialScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { updateProgress } = useGamification();
    const { createPost } = useSocial();
    const [questions, setQuestions] = useState<Question[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [answers, setAnswers] = useState<{ [key: string]: string }>({});
    const [showResults, setShowResults] = useState(false);
    const [score, setScore] = useState({ correct: 0, wrong: 0, total: 0 });
    const [title, setTitle] = useState("Deneme Çöz");

    const fetchTrialData = useCallback(async () => {
        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/trial-exams/quick?cache_bust=${Date.now()}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                if (data.questions && data.questions.length > 0) {
                    const mappedQuestions = data.questions.map((q: any) => {
                        // Eğer options alanı yoksa veya boşsa ve legacy optionA/B/C... alanları varsa
                        if ((!q.options || (Array.isArray(q.options) && q.options.length === 0)) && (q.optionA || q.optionB || q.optionC || q.optionD || q.optionE)) {
                            q.options = {
                                A: q.optionA,
                                B: q.optionB,
                                C: q.optionC,
                                D: q.optionD,
                                E: q.optionE
                            };
                        }
                        return q;
                    });

                    const validQuestions = mappedQuestions.filter((q: any) => {
                        const txt = q.content || q.question || "";
                        if (txt.length < 10) return false;
                        const digitCount = (txt.match(/\d/g) || []).length;
                        return (digitCount / txt.length) < 0.3;
                    });
                    if (validQuestions.length >= 3) {
                        const shuffled = shuffleArray<Question>(validQuestions as Question[]);
                        setQuestions(shuffled.slice(0, 10));
                        if (data.name) setTitle(data.name);
                        setIsLoading(false);
                        return;
                    }
                }
            }
            setQuestions(shuffleArray<Question>(FALLBACK_QUESTIONS));
        } catch (error) {
            console.error('Fetch trial error:', error);
            setQuestions(shuffleArray<Question>(FALLBACK_QUESTIONS));
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchTrialData();
    }, [fetchTrialData]);

    const handleAnswer = (questionId: string | number, option: string) => {
        if (showResults) return;
        setAnswers(prev => ({ ...prev, [questionId.toString()]: option }));
    };

    const calculateScore = async () => {
        let correct = 0;
        let wrong = 0;
        questions.forEach(q => {
            const userAnswerKey = answers[q.id.toString()];
            if (!userAnswerKey) return;
            const optionsList = parseAndRepair(q.options);
            const userOption = optionsList.find(opt => opt.key === userAnswerKey);
            const isCorrect = q.correctAnswer?.toUpperCase() === userAnswerKey?.toUpperCase() || q.correctAnswer === userOption?.value;
            if (isCorrect) {
                correct++;
            } else {
                wrong++;
            }
        });
        setScore({ correct, wrong, total: questions.length });
        setShowResults(true);
        if (correct > 0) {
            updateProgress('SOLVE_QUESTION', correct);
        }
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

    const handleShareResult = () => {
        const message = `🎉 ${title} denemesini yeni bitirdim!\nDoğru: ${score.correct} ✅\nYanlış: ${score.wrong} ❌\nBoş: ${score.total - score.correct - score.wrong} ➖\n\n#kpss #deneme #${title.replace(/\s+/g, '').toLowerCase()}`;
        createPost(message);
        router.push('/(tabs)/social');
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
                <Text style={styles.title}>{title}</Text>
                {!showResults && (
                    <TouchableOpacity style={styles.finishButton} onPress={finishExam}>
                        <Text style={styles.finishButtonText}>Bitir</Text>
                    </TouchableOpacity>
                )}
            </View>
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {showResults && (
                    <ResultsCard
                        score={score}
                        onRetry={() => { setAnswers({}); setShowResults(false); }}
                        onShare={handleShareResult}
                    />
                )}
                {questions.map((q, index) => (
                    <QuestionCard
                        key={q.id}
                        question={q}
                        index={index}
                        userAnswerKey={answers[q.id.toString()]}
                        showResults={showResults}
                        onAnswer={handleAnswer}
                    />
                ))}
                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}
