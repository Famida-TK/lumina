import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Image as ImageIcon, 
  Loader2, 
  Menu,
  Sparkles,
  RefreshCcw,
  X
} from 'lucide-react';
import { ChatMessage } from './components/ChatMessage';
import { InputArea } from './components/InputArea';
import { geminiService } from './services/geminiService';
import { Message, UserInput } from './types';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      type: 'text',
      content: "Welcome to Lumina. I break down complex topics into clear, visual steps. Ask me anything, or upload an image to analyze."
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (input: UserInput) => {
    if (!input.text.trim() && !input.image) return;

    // Add User Message
    const userMsgId = Date.now().toString();
    const newUserMsg: Message = {
      id: userMsgId,
      role: 'user',
      type: 'text',
      content: input.text,
      attachment: input.image
    };

    setMessages(prev => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      // We will request a structured response for "Step by Step" explanation
      // passing the text and the base64 image if it exists.
      const response = await geminiService.generateStructuredResponse(
        input.text,
        input.image ? input.image.split(',')[1] : undefined, // Remove data prefix for API
        input.image ? input.image.split(';')[0].split(':')[1] : undefined // Extract mimeType
      );

      const aiMsgId = (Date.now() + 1).toString();
      
      const newAiMsg: Message = {
        id: aiMsgId,
        role: 'model',
        type: 'structured',
        content: JSON.stringify(response) // Store structured data as string for now, parsed in component
      };

      setMessages(prev => [...prev, newAiMsg]);

    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        role: 'model',
        type: 'text',
        content: "I encountered an error analyzing that. Please try again."
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-neutral-950 text-neutral-100 overflow-hidden">
      {/* Header */}
      <header className="flex-none h-16 border-b border-neutral-900 flex items-center justify-between px-6 bg-neutral-950/80 backdrop-blur-md z-10 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center">
            <Sparkles size={16} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Lumina</h1>
        </div>
        <div className="text-xs font-mono text-neutral-500 hidden sm:block">
          POWERED BY GEMINI 2.5
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 scroll-smooth">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        
        {isLoading && (
          <div className="flex items-center gap-3 animate-pulse text-neutral-500 pl-4">
            <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center border border-neutral-800">
              <Sparkles size={14} />
            </div>
            <span className="text-sm font-mono">Thinking process active...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <InputArea onSend={handleSendMessage} isLoading={isLoading} />
    </div>
  );
}