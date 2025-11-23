import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, StructuredResponse } from '../types';
import { StepList } from './StepList';
import { User } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end mb-6">
        <div className="max-w-[85%] sm:max-w-[70%]">
          {message.attachment && (
             <div className="mb-2 rounded-xl overflow-hidden border border-neutral-800 max-w-xs ml-auto">
               <img src={message.attachment} alt="User attachment" className="w-full h-auto" />
             </div>
          )}
          <div className="bg-neutral-100 text-neutral-900 rounded-2xl rounded-tr-sm px-5 py-3 shadow-lg">
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          </div>
        </div>
      </div>
    );
  }

  // Model Message Logic
  let structuredData: StructuredResponse | null = null;
  
  if (message.type === 'structured') {
    try {
      structuredData = JSON.parse(message.content);
    } catch (e) {
      console.error("Failed to parse structured message", e);
    }
  }

  return (
    <div className="flex gap-4 mb-8 max-w-5xl mx-auto">
      <div className="flex-none">
        <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
        </div>
      </div>
      
      <div className="flex-1 min-w-0">
        {message.type === 'text' ? (
          <div className="prose prose-invert prose-neutral max-w-none">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        ) : structuredData ? (
          <StepList data={structuredData} />
        ) : (
          <div className="text-red-400">Error rendering content.</div>
        )}
      </div>
    </div>
  );
};