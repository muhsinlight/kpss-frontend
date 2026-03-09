import { StyleSheet } from 'react-native';

export const featureStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
        paddingTop: 50,
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        gap: 15,
    },
    backButton: {
        marginRight: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
    },
    content: {
        paddingBottom: 20,
    },
    summaryContainer: {
        marginBottom: 30,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#888',
        marginBottom: 15,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 15,
    },
    statBox: {
        width: '47%',
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 20,
        justifyContent: 'center',
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
        marginBottom: 5,
    },
    statLabel: {
        fontSize: 12,
        color: '#BBB',
    },
    chartContainer: {
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 20,
        minHeight: 250,
    },
    chartPlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    placeholderText: {
        color: '#666',
    },
    // Task styles
    inputContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        gap: 10,
    },
    input: {
        flex: 1,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 15,
        color: '#FFF',
        borderWidth: 1,
        borderColor: '#333',
    },
    addButton: {
        backgroundColor: '#6C63FF',
        width: 50,
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        paddingBottom: 20,
    },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
    },
    checkButton: {
        marginRight: 10,
    },
    taskText: {
        flex: 1,
        color: '#FFF',
        fontSize: 16,
    },
    completedText: {
        textDecorationLine: 'line-through',
        color: '#666',
    },
    // Trial styles
    card: {
        backgroundColor: "#1E1E1E",
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
    },
    questionTitle: {
        fontSize: 16,
        color: "#FF6B6B",
        marginBottom: 10,
        fontWeight: "bold",
    },
    questionText: {
        fontSize: 18,
        color: "#FFF",
        marginBottom: 20,
    },
    options: {
        gap: 10,
    },
    optionButton: {
        padding: 15,
        backgroundColor: "#333",
        borderRadius: 8,
    },
    optionText: {
        color: "#FFF",
        fontSize: 16,
    },
    statsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#1E1E1E',
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    statItem: {
        alignItems: 'center',
    },
    completedTaskItem: {
        opacity: 0.7,
        borderWidth: 1,
        borderColor: '#4ECDC4',
    },
    taskInfo: {
        flex: 1,
    },
    rewardText: {
        fontSize: 12,
        color: '#4ECDC4',
        marginTop: 4,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
        opacity: 0.5,
    },
    emptyText: {
        color: '#FFF',
        fontSize: 16,
        marginTop: 10,
    },
    sectionHeader: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#aaa',
        marginTop: 20,
        marginBottom: 10,
    },
    progressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 6,
    },
    miniProgressBg: {
        flex: 1,
        height: 4,
        backgroundColor: '#333',
        borderRadius: 2,
        overflow: 'hidden',
    },
    miniProgressFill: {
        height: '100%',
        backgroundColor: '#6C63FF',
        borderRadius: 2,
    },
    progressText: {
        fontSize: 11,
        color: '#888',
        minWidth: 35,
    },
    addTaskButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 15,
        gap: 10,
        borderWidth: 1,
        borderColor: '#333',
        borderStyle: 'dashed',
        borderRadius: 12,
        marginTop: 5,
    },
    addTaskText: {
        color: '#6C63FF',
        fontSize: 15,
        fontWeight: '600',
    },
    // Note styles
    noteContainer: {
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 20,
        marginTop: 10,
    },
    noteText: {
        color: '#EEE',
        fontSize: 16,
        lineHeight: 24,
    },
    ttsButton: {
        backgroundColor: '#6C63FF',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 12,
        marginTop: 20,
        gap: 10,
    },
    ttsButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    // Leaderboard styles
    leaderboardItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        gap: 15,
    },
    rankBadge: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
    },
    rankText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    leaderboardInfo: {
        flex: 1,
    },
    leaderboardName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    leaderboardStats: {
        color: '#aaa',
        fontSize: 12,
    },
    xpBadge: {
        backgroundColor: 'rgba(108, 99, 255, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },

    xpBadgeText: {
        color: '#6C63FF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    // New Trial Results and UI
    finishButton: {
        backgroundColor: 'rgba(108, 99, 255, 0.2)',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#6C63FF',
    },
    finishButtonText: {
        color: '#6C63FF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    resultsCard: {
        backgroundColor: '#1E1E24',
        borderRadius: 20,
        padding: 25,
        marginBottom: 25,
        borderWidth: 1,
        borderColor: '#2A2A35',
        alignItems: 'center',
    },
    resultsTitle: {
        color: '#FFF',
        fontSize: 22,
        fontWeight: '900',
        marginBottom: 20,
    },
    resultsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 25,
    },
    resultItem: {
        alignItems: 'center',
        flex: 1,
    },
    resultValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
    },
    resultLabel: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    retryButton: {
        backgroundColor: '#6C63FF',
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 25,
    },
    retryButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    questionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
});

