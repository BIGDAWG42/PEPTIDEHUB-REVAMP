"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, AlertCircle, RefreshCw, HelpCircle, FileText, FlaskConical, Copy, Check } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { PEPTIDES_LIST } from "@/lib/peptides-data";
import { STUDIES_LIST } from "@/lib/studies-data";
import { motion, AnimatePresence } from "framer-motion";

interface ChatMessage {
  sender: "user" | "ai";
  text: string;
  timestamp: Date;
}

// Inline Markdown Parser
function parseInline(text: string): React.ReactNode[] {
  const regex = /(\*\*.*?\*\*|`.*?`|\[.*?\]\(.*?\))/g;
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx} className="font-extrabold text-foreground">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={idx} className="bg-white/[0.08] border border-white/[0.08] px-1.5 py-0.5 rounded font-mono text-[10px] text-cyan-300">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("[") && part.includes("](")) {
      const match = part.match(/\[(.*?)\]\((.*?)\)/);
      if (match) {
        return (
          <a
            key={idx}
            href={match[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors font-semibold"
          >
            {match[1]}
          </a>
        );
      }
    }
    return part;
  });
}

// Block Markdown Parser
function parseMarkdown(text: string) {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const currentLine = line.trim();

    if (currentLine.startsWith("### ")) {
      return (
        <h3 key={lineIdx} className="text-sm font-bold text-cyan-400 mt-4 mb-2 first:mt-0">
          {parseInline(line.slice(4))}
        </h3>
      );
    }
    if (currentLine.startsWith("#### ")) {
      return (
        <h4 key={lineIdx} className="text-xs font-bold text-indigo-300 mt-3.5 mb-1.5">
          {parseInline(line.slice(5))}
        </h4>
      );
    }

    if (currentLine.startsWith("* ") || currentLine.startsWith("- ")) {
      return (
        <li key={lineIdx} className="ml-4 list-disc pl-1 py-0.5 text-muted-foreground/90">
          {parseInline(line.slice(2))}
        </li>
      );
    }
    if (/^\d+\.\s/.test(currentLine)) {
      const match = line.match(/^(\s*\d+)\.\s(.*)/);
      if (match) {
        return (
          <li key={lineIdx} className="ml-4 list-decimal pl-1 py-0.5 text-muted-foreground/90">
            {parseInline(match[2])}
          </li>
        );
      }
    }

    if (currentLine.startsWith("> ")) {
      return (
        <blockquote key={lineIdx} className="border-l-2 border-cyan-500/30 pl-3 py-1 my-3 bg-white/[0.01] text-xs text-muted-foreground/90 italic">
          {parseInline(line.slice(2))}
        </blockquote>
      );
    }

    if (currentLine === "") {
      return <div key={lineIdx} className="h-2" />;
    }

    return (
      <p key={lineIdx} className="mb-2 last:mb-0 text-muted-foreground leading-relaxed">
        {parseInline(line)}
      </p>
    );
  });
}

const SUGGESTIONS = [
  "Explain the mechanism of action of BPC-157",
  "Which peptides are best for fat loss and metabolism?",
  "Suggest a reconstitution plan for a 5mg vial",
  "What is the research status and half-life of Retatrutide?",
];

export function AiAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "ai",
      text: "Hello! I am your AI Peptide Research Assistant. I have direct access to PeptideHub's chemical registry and peer-reviewed studies database. Ask me about compound mechanisms, half-lives, reconstitution guidelines, or related clinical trials.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Client-side NLP Response Engine
  const generateResponse = (query: string): string => {
    const q = query.toLowerCase();

    // 1. Check for specific peptide inquiries
    const matchedPeptide = PEPTIDES_LIST.find(
      (p) => q.includes(p.name.toLowerCase()) || p.commonNames.some((n) => q.includes(n.toLowerCase()))
    );

    if (matchedPeptide) {
      // Find associated studies
      const relatedStudies = STUDIES_LIST.filter(
        (s) => s.peptide.toLowerCase().includes(matchedPeptide.name.toLowerCase()) || 
               matchedPeptide.name.toLowerCase().includes(s.peptide.toLowerCase())
      );

      let response = `### Technical Profile: **${matchedPeptide.name}**\n\n`;
      response += `* **Research Class**: ${matchedPeptide.researchCategory}\n`;
      response += `* **Molecular Weight**: ${matchedPeptide.molecularWeight}\n`;
      response += `* **Estimated Half-Life**: ${matchedPeptide.halfLife}\n`;
      response += `* **Regulatory/Research Status**: ${matchedPeptide.researchStatus}\n\n`;
      
      response += `#### Mechanism of Action:\n${matchedPeptide.mechanismOfAction}\n\n`;
      
      response += `#### Handling & Storage:\n* **Temperature**: ${matchedPeptide.storageInformation}\n* **Protocol**: ${matchedPeptide.stabilityInformation}\n\n`;

      if (relatedStudies.length > 0) {
        response += `#### Peer-Reviewed Publications (${relatedStudies.length}):\n`;
        relatedStudies.forEach((s) => {
          response += `* **${s.title}** (${s.authors}, ${s.year}) - *PMID: [${s.pmid}](https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/)*\n  > ${s.summary}\n`;
        });
      } else {
        response += `*No specific clinical trials currently indexed for this exact alias, but general publications on ${matchedPeptide.researchCategory} can be found in our Research Database.*`;
      }
      return response;
    }

    // 2. Check for category search (e.g., "fat loss", "healing")
    if (q.includes("fat loss") || q.includes("metabolism") || q.includes("weight") || q.includes("obesity") || q.includes("incretin")) {
      const weightPeptides = PEPTIDES_LIST.filter((p) => 
        p.researchCategory.toLowerCase().includes("fat loss") || 
        p.researchCategory.toLowerCase().includes("incretins") || 
        p.researchCategory.toLowerCase().includes("metabolism")
      ).slice(0, 5);

      let response = `### Metabolic & Fat Loss Research Compounds\n\n`;
      response += `Here are the top incretin analogues and metabolic enhancers indexed in our library:\n\n`;
      weightPeptides.forEach((p) => {
        response += `1. **${p.name}** (${p.researchCategory})\n`;
        response += `   * *Mechanism*: ${p.mechanismOfAction.slice(0, 150)}...\n`;
        response += `   * *Half-life*: ${p.halfLife} | *Profile*: [View Details](/library/${p.name.toLowerCase()})\n\n`;
      });
      response += `You can compare these side-by-side using the [Peptide Comparison Tool](/compare).`;
      return response;
    }

    if (q.includes("healing") || q.includes("recovery") || q.includes("repair") || q.includes("injury") || q.includes("wound")) {
      const healingPeptides = PEPTIDES_LIST.filter((p) => 
        p.researchCategory.toLowerCase().includes("recovery") || 
        p.researchCategory.toLowerCase().includes("healing") || 
        p.researchCategory.toLowerCase().includes("repair")
      ).slice(0, 5);

      let response = `### Tissue Recovery & Healing Research Compounds\n\n`;
      response += `Here are the primary repair and angiogenesis-promoting compounds in the library:\n\n`;
      healingPeptides.forEach((p) => {
        response += `1. **${p.name}** (${p.researchCategory})\n`;
        response += `   * *Mechanism*: ${p.mechanismOfAction.slice(0, 150)}...\n`;
        response += `   * *Half-life*: ${p.halfLife} | *Profile*: [View Details](/library/${p.name.toLowerCase()})\n\n`;
      });
      return response;
    }

    if (q.includes("longevity") || q.includes("mitochondria") || q.includes("anti-aging") || q.includes("telomer")) {
      const agePeptides = PEPTIDES_LIST.filter((p) => 
        p.researchCategory.toLowerCase().includes("longevity") || 
        p.researchCategory.toLowerCase().includes("mitochondrial")
      ).slice(0, 5);

      let response = `### Mitochondria & Longevity Compounds\n\n`;
      response += `These compounds target cellular energy, telomeres, and mitochondrial respiration:\n\n`;
      agePeptides.forEach((p) => {
        response += `1. **${p.name}** (${p.researchCategory})\n`;
        response += `   * *Mechanism*: ${p.mechanismOfAction.slice(0, 150)}...\n`;
        response += `   * *Half-life*: ${p.halfLife} | *Profile*: [View Details](/library/${p.name.toLowerCase()})\n\n`;
      });
      return response;
    }

    // 3. Reconstitution inquiries
    if (q.includes("reconstitut") || q.includes("mix") || q.includes("water") || q.includes("dilut")) {
      let response = `### Peptide Reconstitution Protocols (Educational)\n\n`;
      response += `Reconstitution refers to mixing lyophilized (freeze-dried) peptide powder with a solvent—typically **Bacteriostatic Water (0.9% Benzyl Alcohol)** to prevent microbial growth.\n\n`;
      response += `#### Step-by-Step Reconstitution Guidelines:\n`;
      response += `1. **Equilibrate**: Let the peptide vial reach room temperature (around 15-20 minutes) if retrieved from refrigeration.\n`;
      response += `2. **Sanitize**: Clean the rubber stoppers of both the bacteriostatic water vial and the peptide vial with a 70% isopropyl alcohol swab.\n`;
      response += `3. **Draw Diluent**: Using a sterile syringe, draw the desired amount of BAC water (typically 1.0 mL to 3.0 mL depending on target concentration).\n`;
      response += `4. **Slow Transfer**: Insert the needle into the peptide vial at a 45-degree angle. **Aim the water stream against the glass wall of the vial** rather than directly onto the powder to avoid breaking the peptide chains.\n`;
      response += `5. **Dissolve Gently**: Swirl the vial in slow circular motions. **Never shake the vial**, as agitation can denature delicate peptide structures.\n`;
      response += `6. **Refrigerate**: Store the reconstituted vial immediately at 2°C to 8°C (36°F to 46°F).\n\n`;
      response += `For exact dosage calibrations and draw measurements on insulin syringes, use the [Reconstitution Calculator](/calculators?tab=reconstitution).`;
      return response;
    }

    // 4. Fallback responses
    return `I understand you're asking about: "${query}". \n\nI can provide specific profiles for individual peptides if you type their exact name (e.g. **BPC-157**, **Retatrutide**, **MOTS-c**, **Epitalon**). \n\nAlternatively, ask about:\n* **Fat loss** / **Incretin** compounds\n* **Tissue repair** / **Healing** compounds\n* **Reconstitution** instructions\n* **Longevity** / **Mitochondrial** secretagogues`;
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;

    // Add user message
    const userMsg: ChatMessage = { sender: "user", text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const responseText = generateResponse(text);
      const aiMsg: ChatMessage = { sender: "ai", text: responseText, timestamp: new Date() };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 850);
  };

  return (
    <div className="flex flex-col h-[550px] border border-white/[0.08] bg-white/[0.01] rounded-2xl overflow-hidden backdrop-blur-xl">
      {/* Header */}
      <div className="p-4 border-b border-white/[0.06] bg-white/[0.02] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          <h3 className="font-bold text-sm text-foreground flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            AI Scientific Assistant
          </h3>
        </div>
        <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">
          Local Knowledge Sandbox
        </span>
      </div>

      {/* Messages Log */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className={`flex gap-3 max-w-[85%] ${
                msg.sender === "user" ? "ml-auto flex-row-reverse" : ""
              }`}
            >
              {/* Avatar with Glow Rings */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border shadow-md ${
                  msg.sender === "user"
                    ? "bg-cyan-950/20 border-cyan-500/30 text-cyan-400 ring-2 ring-cyan-500/10"
                    : "bg-purple-950/20 border-purple-500/30 text-emerald-400 ring-2 ring-purple-500/10"
                }`}
              >
                {msg.sender === "user" ? (
                  <User className="h-4 w-4" />
                ) : (
                  <FlaskConical className="h-4 w-4" />
                )}
              </div>
              
              {/* Message Bubble */}
              <div
                className={`group/msg relative p-3.5 rounded-2xl leading-relaxed border shadow-sm transition-colors duration-300 ${
                  msg.sender === "user"
                    ? "bg-cyan-950/15 border-cyan-500/20 text-foreground rounded-tr-none shadow-[inset_0_0_12px_rgba(6,182,212,0.03)]"
                    : "bg-white/[0.02] border-white/[0.05] text-muted-foreground rounded-tl-none hover:border-white/[0.1] hover:bg-white/[0.03]"
                }`}
              >
                {/* Copy Button (Only for AI messages) */}
                {msg.sender === "ai" && (
                  <button
                    onClick={() => handleCopy(msg.text, idx)}
                    className="absolute right-2 top-2 opacity-0 group-hover/msg:opacity-100 transition-opacity duration-300 p-1.5 rounded-lg border border-white/[0.08] bg-slate-900/90 hover:bg-slate-800 text-muted-foreground hover:text-foreground cursor-pointer z-10"
                    title="Copy response"
                  >
                    {copiedIdx === idx ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                )}
                
                {/* Text / Markdown Rendered */}
                <div className={msg.sender === "ai" ? "pr-6" : ""}>
                  {msg.sender === "user" ? msg.text : parseMarkdown(msg.text)}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <div className="flex gap-3 max-w-[80%]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-purple-950/20 border-purple-500/30 text-emerald-400 ring-2 ring-purple-500/10">
              <FlaskConical className="h-4 w-4" />
            </div>
            <div className="p-3 bg-white/[0.02] border border-white/[0.05] text-muted-foreground rounded-2xl rounded-tl-none flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Prompts */}
      <div className="p-3 bg-white/[0.01] border-t border-white/[0.04] flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setInput(s)}
            className="px-2.5 py-1 text-[10px] rounded-lg border border-white/[0.06] bg-white/[0.01] text-muted-foreground hover:bg-cyan-500/10 hover:border-cyan-500/30 hover:text-cyan-400 transition-all duration-300 cursor-pointer truncate max-w-full"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-4 border-t border-white/[0.06] bg-white/[0.02]">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Ask about peptide mechanisms, studies, half-lives..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
            className="flex-1 bg-white/[0.02] border border-white/[0.08] focus:border-cyan-500/50 rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
          />
          <Button
            onClick={handleSend}
            size="sm"
            className="rounded-xl px-4 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}
