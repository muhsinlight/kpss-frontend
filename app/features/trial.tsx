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
import AiAssistantModal from "../../components/home/AiAssistantModal";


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
    const [aiModalVisible, setAiModalVisible] = useState(false);
    const [aiInitialQuestion, setAiInitialQuestion] = useState("");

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
                        return txt.length >= 5; // En az 5 karakter olsun yeter
                    });

                    if (validQuestions.length > 0) {
                        const shuffled = shuffleArray<Question>(validQuestions as Question[]);
                        setQuestions(shuffled.slice(0, 20));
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
        try {
            // Send to backend for evaluation and stats tracking
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/trial-exams/0/evaluate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ answers })
            });

            if (response.ok) {
                const result = await response.json();
                setScore({ 
                    correct: result.correctCount, 
                    wrong: result.incorrectCount, 
                    total: result.totalQuestions 
                });
                
                if (result.correctCount > 0) {
                    updateProgress('SOLVE_QUESTION', result.correctCount);
                }
            } else {
                // Fallback to local calculation if backend fails
                let correct = 0;
                let wrong = 0;
                questions.forEach(q => {
                    const userAnswerKey = answers[q.id.toString()];
                    if (!userAnswerKey) return;
                    const optionsList = parseAndRepair(q.options);
                    const userOption = optionsList.find(opt => opt.key === userAnswerKey);
                    const isCorrect = q.correctAnswer?.toUpperCase() === userAnswerKey?.toUpperCase() || q.correctAnswer === userOption?.value;
                    if (isCorrect) correct++; else wrong++;
                });
                setScore({ correct, wrong, total: questions.length });
                if (correct > 0) updateProgress('SOLVE_QUESTION', correct);
            }
        } catch (error) {
            console.error('Evaluation error:', error);
            // Local fallback
            let correct = 0;
            let wrong = 0;
            questions.forEach(q => {
                const userAnswerKey = answers[q.id.toString()];
                if (!userAnswerKey) return;
                const optionsList = parseAndRepair(q.options);
                const userOption = optionsList.find(opt => opt.key === userAnswerKey);
                const isCorrect = q.correctAnswer?.toUpperCase() === userAnswerKey?.toUpperCase() || q.correctAnswer === userOption?.value;
                if (isCorrect) correct++; else wrong++;
            });
            setScore({ correct, wrong, total: questions.length });
        }
        setShowResults(true);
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

    const handleAskAi = (q: Question) => {
        const optionsList = parseAndRepair(q.options);
        const alphabetical = ['A', 'B', 'C', 'D', 'E'];
        const optionsLines = optionsList.map((opt, idx) => {
            const label = alphabetical[idx] || (idx + 1).toString();
            return `${label}) ${opt.value}`;
        });
        const optionsText = optionsLines.join('\n');
        
        const questionPrompt = `Şu soruyu açıklayabilir misin?\n\nSoru: ${q.content || q.question}\n\nŞıklar:\n${optionsText}\n\nDoğru Cevap: ${q.correctAnswer}`;
        setAiInitialQuestion(questionPrompt);
        setAiModalVisible(true);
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
                        onAskAi={handleAskAi}
                    />
                ))}
                <View style={{ height: 40 }} />
            </ScrollView>
            <AiAssistantModal 
                visible={aiModalVisible} 
                onClose={() => { setAiModalVisible(false); setAiInitialQuestion(""); }} 
                initialQuestion={aiInitialQuestion}
            />
        </View>
    );
}
