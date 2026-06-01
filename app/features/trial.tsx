import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useKeepAwake } from "expo-keep-awake";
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
import MathQuestionCard from "../../components/trial/MathQuestionCard";
import ResultsCard from "../../components/trial/ResultsCard";
import AiAssistantModal from "../../components/home/AiAssistantModal";


// Matematik kartı mı kullanılmalı?
// Sadece ders etiketine değil, soru içeriğine de bakarak karar ver.
// Veritabanında yanlış etiketlenmiş matematik soruları da böylece yakalanır.
const shouldUseMathCard = (q: Question) => {
    const l = (q.lesson || '').toUpperCase();
    if (l === 'MATEMATIK' || l === 'GEOMETRI') return true;

    // İçerik bazlı tespit — etiket yanlış olsa bile matematik içeriği yakala
    const txt = q.content ?? q.question ?? '';
    // Matematiksel semboller
    if (/[≠≤≥±√π×÷∞²³⁴⁵∑∫]/.test(txt)) return true;
    // Değişken ve üs/alt indis: x², a³, x^2 vb.
    if (/[a-zA-Z][²³⁴⁵]/.test(txt)) return true;
    if (/[a-zA-Z]\^[0-9]/.test(txt)) return true;
    // LaTeX formülleri
    if (/\\frac|\\sqrt|\\int|\\sum|\\lim|\$/.test(txt)) return true;
    // Mutlak değer: |2x² - 5x - 24|
    if (/\|[^|]*[a-zA-Z][²³\^][^|]*\|/.test(txt)) return true;

    // ─── Türkçe matematik kalıpları (düz metin) ───
    // "x kaçtır", "a kaçtır", "n kaçtır" — tek harf değişken + kaçtır
    if (/\b[a-z]\s+kaçtır/i.test(txt)) return true;
    // "x'in değeri", "a'nın toplamı", "n'nin kaçıdır" vb.
    if (/\b[a-z][''][inıunün]{1,3}\s/i.test(txt)) return true;
    // "olduğuna göre" + sayısal şıklar (negatif sayılar, ondalıklar)
    if (/olduğuna göre/i.test(txt)) {
        const optsList = parseAndRepair(q.options);
        const numericOptions = optsList.filter(o => /^[−\-+]?\s*\d/.test(o.value.trim()));
        if (numericOptions.length >= 4) return true; // 5 şıktan 4'ü sayıysa matematik
    }
    // "kaç cm", "kaç m²", "kaç litre" vb. ölçü birimleri
    if (/kaç\s*(cm|m[²³]?|km|lt|litre|kg|gr|ton|derece|°|TL|lira)\b/i.test(txt)) return true;

    return false;
};

export default function TrialScreen() {
    const router = useRouter();
    useKeepAwake(); // Deneme sırasında ekranın kapanmasını engelle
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
    
    // Timer states
    const [secondsElapsed, setSecondsElapsed] = useState(0);
    const [timerActive, setTimerActive] = useState(false);

    const fetchTrialData = useCallback(async () => {
        try {
            // Cihaz hafızasındaki okunamayan/bildirilmiş soru ID'lerini yükle
            const reportedJson = await AsyncStorage.getItem('@unreadable_questions');
            const reportedIds: string[] = reportedJson ? JSON.parse(reportedJson) : [];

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
                        // Bildirilmiş soruları ele
                        if (reportedIds.includes(q.id.toString())) return false;

                        const txt = q.content || q.question || "";
                        if (txt.length < 15) return false; // Çok kısa soruları at
                        
                        // 0. Ham Unicode escape dizileri (\uXXXX) içeren bozuk sorular
                        if (/\\u[0-9a-fA-F]{3,4}/.test(txt)) return false;
                        
                        // 1. "Padding hatası" (Harf harf ayrılmış OCR hataları)
                        // Örnek: "M a n d a v e" -> 4 veya daha fazla tek harf boşlukla ayrılmışsa
                        const singleLetterPattern = /(?:^|\s)[a-zA-ZçğıöşüÇĞİÖŞÜ](?:\s+[a-zA-ZçğıöşüÇĞİÖŞÜ]){4,}(?:\s|$)/;
                        if (singleLetterPattern.test(txt)) return false;
                        
                        const optsList = parseAndRepair(q.options);
                        if (optsList.length < 5) return false; // 5 şık olmayanları at

                        // Şıklarda padding hatası varsa soruyu toptan at
                        for (const opt of optsList) {
                            if (singleLetterPattern.test(opt.value)) return false;
                        }

                        // 2. Eksik Soru Kökü Filtresi (Öncüllü / Sözel Mantık Soruları)
                        const isRomanOption = (text: string) => {
                            const t = text.toUpperCase();
                            return t.includes('YALNIZ I') || t.includes('YALNIZ II') || t.includes('YALNIZ III') ||
                                   t.includes('I VE II') || t.includes('I VE III') || t.includes('II VE III') ||
                                   t.includes('I, II') || t === 'I' || t === 'II' || t === 'III';
                        };
                        const hasRomanOption = optsList.some(opt => isRomanOption(opt.value));
                        
                        if (hasRomanOption) {
                            // Şıklarda Romen rakamı (Yalnız I vs) varsa, sorunun metninde öncüller (I., 1., vs) olmak ZORUNDA.
                            const hasItemInText = /I[\.\-\)]|II[\.\-\)]|III[\.\-\)]|1[\.\-\)]|2[\.\-\)]/.test(txt);
                            if (!hasItemInText) return false; // Öncüller (kök) eksik!
                        }

                        // "Yukarıdaki", "Buna göre", "Bu parça" deyip paragrafı/tablosu eksik olan mantık/paragraf soruları
                        const lowerTxt = txt.toLowerCase();
                        const contextWords = [
                            "yukarıdaki", "buna göre", "aşağıdaki", "unsurlardan", 
                            "özelliklerden hangileri", "buna bakarak", "bu parça", 
                            "parçaya göre", "parçada", "bu metne", "metne göre", 
                            "metinde", "bu diyalog", "bu tablo",
                            "sıkıştırıldığında", "sıkıştırma", "sıkğırğ", "tanımlanıyor", 
                            "tanımlanan", "kurala göre", "kuralına göre"
                        ];
                        const hasContextWord = contextWords.some(w => lowerTxt.includes(w));
                        if (hasContextWord && txt.length < 160) {
                            // Soru kökü metni (paragraf/tablo) olmadan sadece soru cümlesi kalmış
                            return false;
                        }

                        // Doğrudan soru köküyle başlıyorsa (paragraf hiç yok demektir)
                        const cleanedStart = lowerTxt.replace(/^\s*(?:\d+[\)\.\-]?\s*)+/, '').trim();
                        const directRootPhrases = ['bu parçaya', 'bu parçada', 'parçaya göre', 'parçada', 'bu metne', 'bu metinde', 'metne göre', 'metinde'];
                        if (directRootPhrases.some(p => cleanedStart.startsWith(p))) {
                            return false;
                        }

                        return true;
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
            const filteredFallback = FALLBACK_QUESTIONS.filter(q => !reportedIds.includes(q.id.toString()));
            setQuestions(shuffleArray<Question>(filteredFallback));
        } catch (error) {
            console.error('Fetch trial error:', error);
            const reportedJson = await AsyncStorage.getItem('@unreadable_questions').catch(() => null);
            const reportedIds: string[] = reportedJson ? JSON.parse(reportedJson) : [];
            const filteredFallback = FALLBACK_QUESTIONS.filter(q => !reportedIds.includes(q.id.toString()));
            setQuestions(shuffleArray<Question>(filteredFallback));
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchTrialData();
        setTimerActive(true);
    }, [fetchTrialData]);

    useEffect(() => {
        let interval: any;
        if (timerActive && !showResults) {
            interval = setInterval(() => {
                setSecondsElapsed(prev => prev + 1);
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [timerActive, showResults]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleAnswer = (questionId: string | number, option: string) => {
        if (showResults) return;
        setAnswers(prev => ({ ...prev, [questionId.toString()]: option }));
    };

    const handleReportQuestion = (q: Question) => {
        Alert.alert(
            "Soruyu Bildir",
            "Bu sorunun okunamayan, hatalı veya bozuk olduğunu onaylıyor musunuz? Bu soru bu sınavdan çıkartılacak ve bir daha hiçbir sınavda karşınıza gelmeyecektir.",
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Evet, Bildir",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const saved = await AsyncStorage.getItem('@unreadable_questions');
                            const list = saved ? JSON.parse(saved) : [];
                            if (!list.includes(q.id.toString())) {
                                list.push(q.id.toString());
                                await AsyncStorage.setItem('@unreadable_questions', JSON.stringify(list));
                            }
                            
                            // Ekrandan anında kaldır
                            setQuestions(prev => prev.filter(item => item.id !== q.id));
                            
                            // İşaretlenmiş şıkkı sil
                            setAnswers(prev => {
                                const copy = { ...prev };
                                delete copy[q.id.toString()];
                                return copy;
                            });

                            // Sunucuya arka planda sessizce bildirim yap
                            fetch(`${process.env.EXPO_PUBLIC_API_URL}/trial-exams/report-question`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({ questionId: q.id, reason: 'unreadable' })
                            }).catch(() => {});

                            Alert.alert("Başarılı", "Soru başarıyla okunamıyor olarak bildirildi ve bu sınavdan çıkartıldı.");
                        } catch (err) {
                            console.error("Report question error:", err);
                        }
                    }
                }
            ]
        );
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

    const handleShareResult = async () => {
        const timeStr = formatTime(secondsElapsed);
        const message = `🎉 ${title} denemesini tamamladım!\nDoğru: ${score.correct} ✅ Yanlış: ${score.wrong} ❌ Boş: ${score.total - score.correct - score.wrong} ➖\n\n#kpss #deneme`;
        await createPost(message, 'EXAM_RESULT', {
            correct: score.correct,
            wrong: score.wrong,
            total: score.total,
            time: timeStr,
            examTitle: title,
        });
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
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="time-outline" size={14} color={RedesignColors.accent} />
                        <Text style={{ color: RedesignColors.accent, fontSize: 12, fontWeight: 'bold' }}>
                            {formatTime(secondsElapsed)}
                        </Text>
                    </View>
                </View>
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
                {questions.map((q, index) => {
                    const CardComponent = shouldUseMathCard(q) ? MathQuestionCard : QuestionCard;
                    return (
                        <CardComponent
                            key={q.id}
                            question={q}
                            index={index}
                            userAnswerKey={answers[q.id.toString()]}
                            showResults={showResults}
                            onAnswer={handleAnswer}
                            onAskAi={handleAskAi}
                            onReport={handleReportQuestion}
                        />
                    );
                })}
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
