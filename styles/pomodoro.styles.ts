import { Dimensions, Platform, StyleSheet } from 'react-native';
const { width } = Dimensions.get("window");
export const pomodoroStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#121212",
        paddingTop: 50,
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 30,
    },
    backButton: {
        marginRight: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#FFF",
        flex: 1,
    },
    activeBadge: {
        backgroundColor: '#4ECDC4',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    activeBadgeText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    timerContainer: {
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 30,
    },
    progressRing: {
        backgroundColor: "#1E1E1E",
        borderRadius: (width - 100) / 2,
        width: width - 100,
        height: width - 100,
        alignItems: 'center',
        justifyContent: 'center',
        ...Platform.select({
            ios: {
                shadowColor: "#4ECDC4",
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.3,
                shadowRadius: 20,
            },
            android: {
                elevation: 10,
            },
            web: {
                boxShadow: "0px 0px 20px rgba(78, 205, 196, 0.3)",
            },
        }),
        borderWidth: 3,
        borderColor: '#333',
    },
    timer: {
        fontSize: 52,
        fontWeight: "bold",
        color: "#4ECDC4",
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
    progressPercent: {
        fontSize: 14,
        color: '#888',
        marginTop: 4,
    },
    controls: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 25,
        gap: 20,
    },
    controlButton: {
        backgroundColor: "#4ECDC4",
        padding: 20,
        borderRadius: 40,
    },
    pauseButton: {
        backgroundColor: "#FF6B6B",
    },
    resetButton: {
        backgroundColor: "#333",
        padding: 15,
        borderRadius: 30,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
        padding: 25,
        width: '80%',
        borderWidth: 1,
        borderColor: '#333',
    },
    modalTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
    },
    modalInputRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        marginBottom: 25,
    },
    modalInputGroup: {
        alignItems: 'center',
    },
    modalInput: {
        backgroundColor: '#121212',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#4ECDC4',
        color: '#FFF',
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
        width: 80,
        height: 60,
    },
    modalInputLabel: {
        color: '#888',
        fontSize: 12,
        marginTop: 6,
    },
    modalColon: {
        color: '#4ECDC4',
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 18,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    modalCancel: {
        flex: 1,
        backgroundColor: '#333',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalCancelText: {
        color: '#aaa',
        fontSize: 15,
        fontWeight: 'bold',
    },
    modalApply: {
        flex: 1,
        backgroundColor: '#4ECDC4',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalApplyText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
    presetsContainer: {
        marginBottom: 20,
    },
    presetsTitle: {
        color: '#888',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    presetsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    presetButton: {
        backgroundColor: '#1E1E1E',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
    },
    presetActive: {
        borderColor: '#4ECDC4',
        backgroundColor: 'rgba(78, 205, 196, 0.15)',
    },
    presetText: {
        color: '#aaa',
        fontSize: 14,
        fontWeight: 'bold',
    },
    presetTextActive: {
        color: '#4ECDC4',
    },
});
