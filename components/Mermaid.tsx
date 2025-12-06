import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface MermaidProps {
  chart: string;
}

export const Mermaid: React.FC<MermaidProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  
  useEffect(() => {
    mermaid.initialize({ 
        startOnLoad: false, 
        theme: 'dark', 
        securityLevel: 'loose',
        fontFamily: 'Inter',
        mindmap: { useMaxWidth: false },
        flowchart: { useMaxWidth: false }
    });
  }, []);

  useEffect(() => {
    const renderChart = async () => {
        if (!containerRef.current || !chart) return;
        
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        try {
            // Clean up previous SVG to prevent duplicates visually before replace
            setSvgContent(''); 
            
            // Validate chart simple check
            if(!chart.includes('mindmap') && !chart.includes('graph')) {
               // Fallback or wait
               return;
            }

            const { svg } = await mermaid.render(id, chart);
            setSvgContent(svg);
        } catch (err) {
            console.error("Mermaid Render Error", err);
            setSvgContent(`<div class="text-red-500 text-xs p-4 border border-red-500/20 rounded">Failed to render diagram. Syntax might be invalid.</div>`);
        }
    };

    const timer = setTimeout(renderChart, 100);
    return () => clearTimeout(timer);
  }, [chart]);

  return (
    <div className="w-full h-full min-h-[300px] flex items-center justify-center overflow-auto bg-[#0B1120] p-4">
        <div 
            ref={containerRef}
            className="w-full h-full flex items-center justify-center"
            dangerouslySetInnerHTML={{ __html: svgContent }} 
        />
    </div>
  );
};