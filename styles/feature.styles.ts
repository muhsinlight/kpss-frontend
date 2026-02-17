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
});
