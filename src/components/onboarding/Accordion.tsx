import React, { useState, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import DOMPurify from 'dompurify';

interface AccordionProps {
  title: string;
  content: string;
  id: string;
}

const formatContent = (htmlString: string): string => {
  const sanitized = DOMPurify.sanitize(htmlString);
  return sanitized
    .replace(/<p>/g, '<p class="mb-4">')
    .replace(/<h2>/g, '<h3 class="text-xl font-semibold mt-6 mb-3 text-data font-sans">')
    .replace(/<ul>/g, '<ul class="list-disc list-inside space-y-2 my-4 pl-4 text-muted">')
    .replace(/<ol>/g, '<ol class="list-decimal list-inside space-y-2 my-4 pl-4 text-muted">')
    .replace(/<li>/g, '<li class="marker:text-data">')
    .replace(/<strong>/g, '<strong class="font-bold text-accent">');
};

export const Accordion: React.FC<AccordionProps> = ({ title, content, id }) => {
  const [isOpen, setIsOpen] = useState(false);

  const formattedContent = useMemo(() => formatContent(content), [content]);
  const buttonId = `${id}-button`;
  const contentId = `${id}-content`;

  return (
    <div className="border-b border-line last:border-0 hover:bg-accent/[0.02] transition-colors">
      <button
        id={buttonId}
        onClick={() => setIsOpen(!isOpen)}
        className="group w-full flex justify-between items-center py-6 px-4 text-left transition-all"
        aria-expanded={isOpen}
        aria-controls={contentId}
      >
        <h2 className="text-xl font-sans text-fg tracking-tighter group-hover:translate-x-1 transition-transform font-semibold">
          {title}
        </h2>
        <div className={`p-2 rounded-full bg-fg/5 transition-all ${isOpen ? 'rotate-180 bg-fg/10' : ''}`}>
          <ChevronDown className="w-5 h-5 text-muted" />
        </div>
      </button>
      <div
        id={contentId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100 mb-8' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div
            className="px-6 text-muted leading-relaxed font-sans text-lg selection:bg-data/20 font-semibold"
            dangerouslySetInnerHTML={{ __html: formattedContent }}
          />
        </div>
      </div>
    </div>
  );
};
