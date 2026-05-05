export interface TopicNote {
    id: number;
    name: string;
    note?: string; 
    definition?: string; 
    keyPoints?: string[];
    summary?: string; 
    example?: {
        question: string;
        options: string[];
        explanation: Record<string, string>;
    };
    isVerified: boolean;
    audioUrl?: string;
}
