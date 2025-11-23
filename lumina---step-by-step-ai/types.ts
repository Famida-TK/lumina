export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface Step {
  stepNumber: number;
  title: string;
  description: string;
  chartData?: ChartDataPoint[]; // Optional visualization for this step
}

export interface StructuredResponse {
  mainTopic: string;
  summary: string;
  steps: Step[];
  suggestedImagePrompt?: string; // Prompt to generate an image related to the topic
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  type: 'text' | 'structured' | 'image';
  content: string; // JSON string for structured, text for text, url for image
  attachment?: string; // Base64 data url for user uploads
}

export interface UserInput {
  text: string;
  image?: string; // Base64
}
