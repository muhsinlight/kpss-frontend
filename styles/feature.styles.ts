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
});
