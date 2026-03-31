
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { RedesignColors } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useGamification } from "../../hooks/useGamification";
import { useSocial } from "../../context/SocialContext";
import { featureStyles as styles } from "../../styles/feature.styles";

interface Question {
    id: string | number;
    content?: string;
    question?: string;
    options: string[] | { [key: string]: string };
    correctAnswer: string;
}

export const parseAndRepair = (rawOptions: any): { key: string, value: string }[] => {
    const cleanup = (val: any) => {
        if (val == null) return "";
        // If an option contains common case study preamble separators, trim it
        const markers = [". soruları aşağıdaki bilgilere", ". soruyu aşağıdaki bilgilere", "soruları yukarıdaki bilgilere"];
        let cleaned = String(val);
        for (const m of markers) {
            const idx = cleaned.indexOf(m);
            if (idx !== -1) {
                const beforeText = cleaned.substring(0, idx);
                const match = beforeText.match(/(\s+\d+.+)$/);
                if (match) {
                    cleaned = beforeText.substring(0, beforeText.length - match[0].length);
                } else {
                    cleaned = beforeText;
                }
            }
        }
        return cleaned.trim();
    };

    if (Array.isArray(rawOptions)) {
        return rawOptions.map((o: any) => {
            if (typeof o === 'object' && o !== null) {
                const k = o.key !== undefined ? String(o.key) : o.id ? String(o.id) : '';
                const v = o.value !== undefined ? String(o.value) : o.text !== undefined ? String(o.text) : '';
                if (k || v) {
                    return { key: k || v, value: cleanup(v || k) };
                }
            }
            return { key: String(o), value: cleanup(o) };
        });
    }
    
    if (typeof rawOptions === 'object' && rawOptions !== null) {
        return Object.entries(rawOptions).map(([key, value]) => ({ key, value: cleanup(String(value)) }));
    }

    if (typeof rawOptions === 'string') {
        try {
            const parsed = JSON.parse(rawOptions);
            return parseAndRepair(parsed);
        } catch (e) {
            const pattern = /([A-E][\)|\s\-])/g;
            if (pattern.test(rawOptions)) {
                const parts = rawOptions.split(pattern).filter(p => p !== undefined && p !== "");
                const result = [];
                let currentKey = "";
                for (let p of parts) {
                    const clean = p.trim();
                    if (/^[A-E][\)|\s\-]$/.test(clean)) {
                        currentKey = clean.replace(/[\)|\s\-]/g, "");
                    } else if (currentKey && clean) {
                        result.push({ key: currentKey, value: cleanup(clean) });
                        currentKey = "";
                    }
                }
                if (result.length > 0) return result;
            }
            return [{ key: rawOptions.substring(0, 1).toUpperCase(), value: cleanup(rawOptions) }];
        }
    }
    return [];
};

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

    useEffect(() => {
        fetchTrialData();
    }, []);

    const fetchTrialData = async () => {
        const qualityFallback = [
            { id: 'f1', content: "Aşağıdakilerden hangisi 1923 yılında kurulan Türkiye Cumhuriyeti'nin ilk Başbakanıdır?", options: ["Mustafa Kemal Atatürk", "İsmet İnönü", "Fevzi Çakmak", "Kazım Karabekir", "Celal Bayar"], correctAnswer: "İsmet İnönü" },
            { id: 'f2', content: "Türkiye'nin en uzun kıyı şeridine sahip olan bölgesi aşağıdakilerden hangisidir?", options: ["Karadeniz Bölgesi", "Akdeniz Bölgesi", "Ege Bölgesi", "Marmara Bölgesi", "Güneydoğu Anadolu Bölgesi"], correctAnswer: "Ege Bölgesi" },
            { id: 'f3', content: "Birleşmiş Milletler (BM) Genel Merkezi hangi şehirdedir?", options: ["Cenevre", "Paris", "Londra", "New York", "Brüksel"], correctAnswer: "New York" },
            { id: 'f4', content: "Anayasa Mahkemesi kaç üyeden oluşur?", options: ["11", "13", "15", "17", "19"], correctAnswer: "15" },
            { id: 'f5', content: "İstiklal Marşı'nın bestecisi kimdir?", options: ["Mehmet Akif Ersoy", "Zeki Üngör", "Osman Zeki Üngör", "Cemal Reşit Rey", "Adnan Saygun"], correctAnswer: "Osman Zeki Üngör" },
            { id: 'f6', content: "Aşağıdakilerden hangisi bir 'Dünya Miras Listesi'nde yer alan Kapadokya hangi ilimizdedir?", options: ["Nevşehir", "Kayseri", "Aksaray", "Niğde", "Kırşehir"], correctAnswer: "Nevşehir" },
            { id: 'f7', content: "Yüksek Seçim Kurulu (YSK) üyelerinin görev süresi kaç yıldır?", options: ["4", "5", "6", "7", "9"], correctAnswer: "6" },
            { id: 'f8', content: "2024 Avrupa Futbol Şampiyonası (EURO 2024) hangi ülkede düzenlenmiştir?", options: ["Fransa", "İtalya", "İspanya", "Almanya", "İngiltere"], correctAnswer: "Almanya" },
            { id: 'f9', content: "Türkiye'nin ilk yerli üretim otomobili aşağıdakilerden hangisidir?", options: ["Anadol", "Devrim", "Togg", "Murat 124", "Kartal"], correctAnswer: "Devrim" },
            { id: 'f10', content: "Türk tarihinin ilk yazılı belgeleri olan Orhun Kitabeleri günümüzde hangi ülke sınırlarındadır?", options: ["Türkiye", "Kazakistan", "Özbekistan", "Moğolistan", "Kırgızistan"], correctAnswer: "Moğolistan" }
        ];

        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/trial-exams/quick`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.questions && data.questions.length > 0) {
                    // Simple logic to detect "garbage" questions (too many non-alphabetic chars)
                    const validQuestions = data.questions.filter((q: any) => {
                        const txt = q.content || q.question || "";
                        if (txt.length < 10) return false;
                        const digitCount = (txt.match(/\d/g) || []).length;
                        return (digitCount / txt.length) < 0.3; // If more than 30% are digits, it's likely garbage
                    });

                    if (validQuestions.length >= 3) {
                        setQuestions(validQuestions.slice(0, 10));
                        if (data.name) setTitle(data.name);
                        setIsLoading(false);
                        return;
                    }
                }
            }
            
            setQuestions(qualityFallback);
        } catch (error) {
            console.error('Fetch trial error:', error);
            setQuestions(qualityFallback);
        } finally {
            setIsLoading(false);
        }
    };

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
            
            const isCorrect = q.correctAnswer === userAnswerKey || q.correctAnswer === userOption?.value;
            
            if (isCorrect) {
                correct++;
            } else {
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
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                            <TouchableOpacity style={[styles.retryButton, { flex: 1 }]} onPress={() => {
                                setAnswers({});
                                setShowResults(false);
                            }}>
                                <Text style={styles.retryButtonText}>Tekrar Çöz</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.retryButton, { flex: 1, backgroundColor: '#6C63FF' }]} onPress={handleShareResult}>
                                <Text style={styles.retryButtonText}>Sonucumu Paylaş</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {questions.map((q, index) => {
                    // Handle options parsing (backend sends object or array)
                    // Handle options parsing (backend sends object or array)
                    let optionsList: { key: string, value: string }[] = parseAndRepair(q.options);

                    const userAnswerKey = answers[q.id.toString()];
                    const questionText = q.content || q.question;

                    return (
                        <View key={q.id} style={styles.card}>
                            <View style={styles.questionHeader}>
                                <Text style={styles.questionTitle}>Soru {index + 1}</Text>
                                {showResults && (
                                    <Ionicons 
                                        name={q.correctAnswer === userAnswerKey || q.correctAnswer === optionsList.find(opt => opt.key === userAnswerKey)?.value ? "checkmark-circle" : "close-circle"} 
                                        size={20} 
                                        color={q.correctAnswer === userAnswerKey || q.correctAnswer === optionsList.find(opt => opt.key === userAnswerKey)?.value ? "#4ECDC4" : "#FF6B6B"} 
                                    />
                                )}
                            </View>
                            <Text style={styles.questionText}>{questionText}</Text>
                            <View style={styles.options}>
                                {optionsList.map((opt, i) => {
                                    const isSelected = userAnswerKey === opt.key;
                                    const isCorrect = q.correctAnswer === opt.key || q.correctAnswer === opt.value;
                                    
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
                                            onPress={() => handleAnswer(q.id, opt.key)}
                                            disabled={showResults}
                                        >
                                            <Text style={[styles.optionText, isSelected && { color: RedesignColors.accent, fontWeight: 'bold' }]}>
                                                {opt.key.length === 1 ? `${opt.key}) ` : ''}{opt.value}
                                            </Text>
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



