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
        marginBottom: 40,
    },
    backButton: {
        marginRight: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#FFF",
    },
    timerContainer: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#1E1E1E",
        borderRadius: width / 2,
        width: width - 40,
        height: width - 40,
        marginBottom: 40,
        shadowColor: "#4ECDC4",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    timer: {
        fontSize: 80,
        fontWeight: "bold",
        color: "#4ECDC4",
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
    controls: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 30,
        gap: 20,
    },
    controlButton: {
        backgroundColor: "#4ECDC4",
        padding: 20,
        borderRadius: 40,
    },
    resetButton: {
        backgroundColor: "#333",
        padding: 15,
        borderRadius: 30,
    },
    instructionBox: {
        backgroundColor: "#333",
        padding: 20,
        borderRadius: 16,
    },
    instructionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#FFF",
        marginBottom: 10,
    },
    instructionText: {
        color: "#BBB",
        marginBottom: 5,
        fontSize: 16,
    },
});
