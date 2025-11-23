import React, { useState } from 'react';
import { StructuredResponse } from '../types';
import { ChartWidget } from './ChartWidget';
import { ImageGenerator } from './ImageGenerator';
import ReactMarkdown from 'react-markdown';
import { ChevronDown, ChevronRight, Activity } from 'lucide-react';

interface StepListProps {
  data: StructuredResponse;
}

export const StepList: React.FC<StepListProps> = ({ data }) => {
  const [expandedStep, setExpandedStep] = useState<number | null>(1); // Default first step open

  const toggleStep = (stepNum: number) => {
    setExpandedStep(expandedStep === stepNum ? null : stepNum);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">{data.mainTopic}</h2>
        <p className="text-neutral-400 leading-relaxed text-lg">{data.summary}</p>
      </div>

      {data.suggestedImagePrompt && (
        <ImageGenerator prompt={data.suggestedImagePrompt} />
      )}

      <div className="space-y-4 mt-8">
        {data.steps.map((step) => {
          const isExpanded = expandedStep === step.stepNumber;
          
          return (
            <div 
              key={step.stepNumber} 
              className={`
                border rounded-2xl transition-all duration-300 overflow-hidden
                ${isExpanded 
                  ? 'bg-neutral-900/50 border-neutral-700 shadow-lg shadow-black/20' 
                  : 'bg-neutral-900/20 border-neutral-800 hover:border-neutral-700'
                }
              `}
            >
              <button
                onClick={() => toggleStep(step.stepNumber)}
                className="w-full flex items-center gap-4 p-4 text-left focus:outline-none"
              >
                <div className={`
                  flex-none w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm border
                  ${isExpanded 
                    ? 'bg-white text-black border-white' 
                    : 'bg-transparent text-neutral-500 border-neutral-700'
                  }
                `}>
                  {step.stepNumber}
                </div>
                
                <h3 className={`flex-1 font-semibold text-lg ${isExpanded ? 'text-white' : 'text-neutral-300'}`}>
                  {step.title}
                </h3>
                
                {step.chartData && (
                   <Activity size={16} className="text-blue-400 mr-2" />
                )}

                <div className="text-neutral-500">
                  {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </div>
              </button>

              <div className={`
                transition-all duration-300 ease-in-out
                ${isExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}
              `}>
                <div className="p-4 pt-0 pl-16 pr-6 pb-6 space-y-4">
                  <div className="prose prose-invert prose-neutral max-w-none text-neutral-300 leading-7">
                    <ReactMarkdown>{step.description}</ReactMarkdown>
                  </div>

                  {step.chartData && step.chartData.length > 0 && (
                    <div className="mt-6 p-4 rounded-xl bg-neutral-950 border border-neutral-800">
                      <h4 className="text-xs font-mono text-neutral-500 mb-4 uppercase tracking-wider">Data Visualization</h4>
                      <ChartWidget data={step.chartData} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};