import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles, AlertCircle } from 'lucide-react';
import { geminiService } from '../services/geminiService';

interface ImageGeneratorProps {
  prompt: string;
}

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({ prompt }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [generated, setGenerated] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError(false);
    try {
      const url = await geminiService.generateImage(prompt);
      setImageUrl(url);
      setGenerated(true);
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (generated && imageUrl) {
    return (
      <div className="w-full rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-900 mt-4 relative group animate-in fade-in zoom-in duration-500">
        <img src={imageUrl} alt="Generated Visualization" className="w-full h-64 sm:h-80 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
            <p className="text-white/80 text-sm font-mono line-clamp-2">{prompt}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4">
        {error && (
            <div className="mb-2 text-red-400 text-sm flex items-center gap-2">
                <AlertCircle size={14} />
                Failed to generate image. Try again?
            </div>
        )}
        <button
            onClick={handleGenerate}
            disabled={loading}
            className={`
                group flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-neutral-700 
                hover:border-neutral-500 hover:bg-neutral-900 transition-all w-full text-left
                ${loading ? 'opacity-50 cursor-not-allowed' : ''}
            `}
        >
            <div className={`
                w-10 h-10 rounded-lg flex items-center justify-center transition-colors
                ${loading ? 'bg-neutral-800' : 'bg-neutral-800 group-hover:bg-neutral-700 text-neutral-300 group-hover:text-white'}
            `}>
                {loading ? <Sparkles size={18} className="animate-spin" /> : <ImageIcon size={18} />}
            </div>
            <div>
                <div className="text-sm font-medium text-neutral-300 group-hover:text-white transition-colors">
                    {loading ? 'Generating visualization...' : 'Generate Illustration'}
                </div>
                <div className="text-xs text-neutral-500 line-clamp-1">
                    "{prompt}"
                </div>
            </div>
        </button>
    </div>
  );
};