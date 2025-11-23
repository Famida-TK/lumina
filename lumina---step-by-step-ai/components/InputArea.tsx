import React, { useState, useRef } from 'react';
import { Send, Image as ImageIcon, X } from 'lucide-react';
import { UserInput } from '../types';

interface InputAreaProps {
  onSend: (input: UserInput) => void;
  isLoading: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSend, isLoading }) => {
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = () => {
    if ((!text.trim() && !selectedImage) || isLoading) return;
    onSend({ text, image: selectedImage || undefined });
    setText('');
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex-none p-4 sm:p-6 bg-neutral-950/90 backdrop-blur-lg border-t border-neutral-900 sticky bottom-0 z-20">
      <div className="max-w-4xl mx-auto flex flex-col gap-2">
        {selectedImage && (
          <div className="relative inline-block w-24 h-24 rounded-lg overflow-hidden border border-neutral-800 mb-2 group">
            <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" />
            <button 
              onClick={() => { setSelectedImage(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
              className="absolute top-1 right-1 bg-black/50 hover:bg-black/80 text-white rounded-full p-1 transition-colors"
            >
              <X size={12} />
            </button>
          </div>
        )}
        
        <div className="flex items-end gap-3 bg-neutral-900 border border-neutral-800 rounded-2xl p-2 focus-within:ring-1 focus-within:ring-neutral-700 transition-all shadow-lg shadow-black/50">
          <button 
            className="p-3 text-neutral-400 hover:text-white transition-colors hover:bg-neutral-800 rounded-xl"
            onClick={() => fileInputRef.current?.click()}
            title="Add image"
          >
            <ImageIcon size={20} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleImageSelect}
          />
          
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question or upload an image to analyze..."
            className="flex-1 bg-transparent text-neutral-100 placeholder-neutral-500 text-base resize-none focus:outline-none py-3 max-h-32 min-h-[48px]"
            rows={1}
            style={{ minHeight: '48px' }}
          />
          
          <button 
            onClick={handleSend}
            disabled={(!text.trim() && !selectedImage) || isLoading}
            className={`p-3 rounded-xl transition-all duration-300 ${
              (!text.trim() && !selectedImage) || isLoading
                ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed' 
                : 'bg-white text-black hover:bg-neutral-200 shadow-md shadow-white/10'
            }`}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};