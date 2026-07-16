"use client";

import { useState, useEffect } from "react";
import {
  Mail,
  Lock,
  Dna,
  Bookmark,
  Star,
  FolderOpen,
  User,
  LogOut,
  FolderPlus,
  Trash2,
  ChevronRight,
  Plus,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Sparkles,
  ListPlus,
  FileSpreadsheet,
  PlusCircle,
  XCircle,
  Printer,
  CreditCard,
  Shield,
  Check,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { PEPTIDES_LIST } from "@/lib/peptides-data";

interface UserProfile {
  name: string;
  email: string;
}

interface Protocol {
  id: string;
  name: string;
  peptides: string[];
  doseMcg: number;
  frequency: string;
  durationWeeks: number;
  notes: string;
  checkedDays: { [key: string]: boolean }; // Format: "week-day" e.g., "1-3" for week 1, day 3
}

export function AccountContent() {
  // Authentication states
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  
  // Premium Subscriptions state
  const [userTier, setUserTier] = useState<string>("Free Account");
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  
  // Collections states
  const [collections, setCollections] = useState<{ [key: string]: string[] }>({});
  const [newCollectionName, setNewCollectionName] = useState("");
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  
  // Favorites/Bookmarks state
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  // Protocol states
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [isCreatingProtocol, setIsCreatingProtocol] = useState(false);
  const [activeProtocolId, setActiveProtocolId] = useState<string | null>(null);
  const [printingProtocol, setPrintingProtocol] = useState<Protocol | null>(null);
  
  // Protocol Form states
  const [protocolName, setProtocolName] = useState("");
  const [selectedPepIds, setSelectedPepIds] = useState<string[]>([]);
  const [protocolDose, setProtocolDose] = useState<number>(250);
  const [protocolFrequency, setProtocolFrequency] = useState("Daily");
  const [protocolWeeks, setProtocolWeeks] = useState<number>(8);
  const [protocolNotes, setProtocolNotes] = useState("");

  // Check login session, bookmarks, collections, and protocols on mount
  useEffect(() => {
    // Session check
    const sessionUser = localStorage.getItem("userSession");
    if (sessionUser) {
      setUser(JSON.parse(sessionUser));
    }

    // Bookmarks check
    const savedBookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");
    setBookmarks(savedBookmarks);

    // Collections check
    const savedCollections = JSON.parse(localStorage.getItem("collections") || '{"My First Folder": ["bpc-157", "tb-500"]}');
    setCollections(savedCollections);

    // Protocols check
    const savedProtocols = JSON.parse(localStorage.getItem("protocols") || "[]");
    setProtocols(savedProtocols);

    // Premium Tier check
    const savedTier = localStorage.getItem("userTier") || "Free Account";
    setUserTier(savedTier);
  }, []);

  // Trigger print dialog when printingProtocol is set
  useEffect(() => {
    if (printingProtocol) {
      const t = setTimeout(() => {
        window.print();
        setPrintingProtocol(null);
      }, 100);
      return () => clearTimeout(t);
    }
  }, [printingProtocol]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    if (isSignUp) {
      if (!displayName) {
        alert("Please enter a display name.");
        return;
      }
      const newUser = { name: displayName, email };
      localStorage.setItem("userSession", JSON.stringify(newUser));
      setUser(newUser);
    } else {
      // Simulate login
      const loggedUser = { name: email.split("@")[0], email };
      localStorage.setItem("userSession", JSON.stringify(loggedUser));
      setUser(loggedUser);
    }

    // Reset input fields
    setEmail("");
    setPassword("");
    setDisplayName("");
  };

  const handleSignOut = () => {
    localStorage.removeItem("userSession");
    setUser(null);
    setSelectedCollection(null);
    setActiveProtocolId(null);
    setIsCreatingProtocol(false);
  };

  // Bookmark / Favorites operations
  const handleRemoveBookmark = (id: string) => {
    const updated = bookmarks.filter((bId) => bId !== id);
    localStorage.setItem("bookmarks", JSON.stringify(updated));
    setBookmarks(updated);
  };

  const favoritePeptides = bookmarks
    .map((bId) => PEPTIDES_LIST.find((p) => p.id === bId || p.name.toLowerCase() === bId.toLowerCase()))
    .filter(Boolean) as any[];

  // Collections operations
  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCollectionName.trim();
    if (!cleanName) return;

    if (collections[cleanName]) {
      alert("A folder with this name already exists.");
      return;
    }

    const updated = { ...collections, [cleanName]: [] };
    localStorage.setItem("collections", JSON.stringify(updated));
    setCollections(updated);
    setNewCollectionName("");
  };

  const handleDeleteCollection = (folderName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const { [folderName]: _, ...updated } = collections;
    localStorage.setItem("collections", JSON.stringify(updated));
    setCollections(updated);
    if (selectedCollection === folderName) {
      setSelectedCollection(null);
    }
  };

  const handleAddPeptideToCollection = (folderName: string, peptideId: string) => {
    const currentFolderPeptides = collections[folderName] || [];
    if (currentFolderPeptides.includes(peptideId)) return;

    const updatedFolder = [...currentFolderPeptides, peptideId];
    const updated = { ...collections, [folderName]: updatedFolder };
    localStorage.setItem("collections", JSON.stringify(updated));
    setCollections(updated);
  };

  // Protocol Cycle Scheduler operations
  const handleCreateProtocol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!protocolName.trim()) {
      alert("Please enter a protocol name.");
      return;
    }
    if (selectedPepIds.length === 0) {
      alert("Please select at least one peptide.");
      return;
    }

    const newProtocol: Protocol = {
      id: Math.random().toString(36).substr(2, 9),
      name: protocolName.trim(),
      peptides: selectedPepIds,
      doseMcg: protocolDose,
      frequency: protocolFrequency,
      durationWeeks: protocolWeeks,
      notes: protocolNotes.trim(),
      checkedDays: {},
    };

    const updated = [...protocols, newProtocol];
    localStorage.setItem("protocols", JSON.stringify(updated));
    setProtocols(updated);

    // Reset Form
    setProtocolName("");
    setSelectedPepIds([]);
    setProtocolDose(250);
    setProtocolFrequency("Daily");
    setProtocolWeeks(8);
    setProtocolNotes("");
    setIsCreatingProtocol(false);
  };

  const handleDeleteProtocol = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = protocols.filter((p) => p.id !== id);
    localStorage.setItem("protocols", JSON.stringify(updated));
    setProtocols(updated);
    if (activeProtocolId === id) {
      setActiveProtocolId(null);
    }
  };

  const handleToggleDay = (protocolId: string, weekNum: number, dayNum: number) => {
    const updated = protocols.map((p) => {
      if (p.id === protocolId) {
        const dayKey = `${weekNum}-${dayNum}`;
        const updatedChecked = { ...p.checkedDays };
        if (updatedChecked[dayKey]) {
          delete updatedChecked[dayKey];
        } else {
          updatedChecked[dayKey] = true;
        }
        return { ...p, checkedDays: updatedChecked };
      }
      return p;
    });

    localStorage.setItem("protocols", JSON.stringify(updated));
    setProtocols(updated);
  };

  const togglePeptideSelection = (pepName: string) => {
    if (selectedPepIds.includes(pepName)) {
      setSelectedPepIds(selectedPepIds.filter((p) => p !== pepName));
    } else {
      setSelectedPepIds([...selectedPepIds, pepName]);
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardName || !cardNumber || !cardExpiry || !cardCvc) {
      alert("Please fill out all billing fields.");
      return;
    }
    setCheckoutLoading(true);
    setTimeout(() => {
      setCheckoutLoading(false);
      setCheckoutSuccess(true);
      setUserTier("Professional Research Tier");
      localStorage.setItem("userTier", "Professional Research Tier");
    }, 1800);
  };

  const handleDowngrade = () => {
    if (confirm("Are you sure you want to cancel your Professional Research subscription?")) {
      setUserTier("Free Account");
      localStorage.setItem("userTier", "Free Account");
      alert("Subscription cancelled successfully.");
    }
  };

  const openCheckout = () => {
    setCheckoutSuccess(false);
    setCardName("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvc("");
    setShowCheckout(true);
  };

  return (
    <div>
      {/* 
        ==================== PRINT ONLY CYCLE CALENDAR CHECKLIST ====================
      */}
      {printingProtocol && (
        <div className="hidden print:block bg-white text-black p-8 max-w-4xl mx-auto space-y-6 text-sm border-4 border-double border-slate-800 rounded-xl">
          <div className="border-b-4 border-slate-800 pb-4 text-center">
            <h1 className="text-3xl font-extrabold tracking-tight uppercase">Peptide Cycle Checklist</h1>
            <p className="text-xs text-slate-500 font-mono mt-1">LABORATORY COMPLIANCE FRIDGE LOG</p>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-4 text-xs font-mono">
            <div className="space-y-1">
              <p className="text-slate-500 font-bold uppercase text-[9px]">Protocol Name</p>
              <p className="text-base font-bold text-slate-800">{printingProtocol.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 font-bold uppercase text-[9px]">Active Compounds</p>
              <p className="text-sm font-bold text-slate-800">{printingProtocol.peptides.join(" + ")}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 font-bold uppercase text-[9px]">Formulation Details</p>
              <p className="text-sm font-bold text-slate-800">{printingProtocol.doseMcg} mcg ({printingProtocol.frequency})</p>
            </div>
          </div>

          <div className="mt-8 border border-slate-300 rounded-lg overflow-hidden">
            <table className="w-full text-center border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 font-bold text-xs uppercase text-slate-700">
                  <th className="p-2.5 text-left pl-4">Week</th>
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                    <th key={day} className="p-2.5 w-16">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {Array.from({ length: printingProtocol.durationWeeks }).map((_, weekIdx) => {
                  const weekNum = weekIdx + 1;
                  return (
                    <tr key={weekNum} className="border-b border-slate-200">
                      <td className="p-3 font-semibold text-slate-700 text-left pl-4">Week {weekNum}</td>
                      {Array.from({ length: 7 }).map((_, dayIdx) => (
                        <td key={dayIdx} className="p-3">
                          <div className="h-6 w-6 border-2 border-slate-400 rounded mx-auto flex items-center justify-center font-bold text-slate-700 text-xs">
                            {/* Empty square for manual checklist crossing */}
                          </div>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {printingProtocol.notes && (
            <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 mt-6 text-xs">
              <p className="font-bold text-slate-700 mb-1">Research Notes:</p>
              <p className="text-slate-600 leading-relaxed">{printingProtocol.notes}</p>
            </div>
          )}

          <div className="pt-8 border-t border-slate-200 mt-12 grid grid-cols-2 gap-8 text-xs font-mono text-slate-500">
            <div>
              <p>Researcher Initial: _________</p>
              <p className="mt-4">Start Date: ____________</p>
            </div>
            <div>
              <p>Reconstitution Date: _________</p>
              <p className="mt-4">Discard Date: ____________</p>
            </div>
          </div>
        </div>
      )}

      {/* 
        ==================== INTERACTIVE WEB SCREEN LAYOUT ====================
      */}
      <div className="print:hidden">
        {user ? (
          /* ==================== AUTHENTICATED DASHBOARD VIEW ==================== */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Researcher Dashboard</h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Manage your saved libraries, custom collections, and research settings
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="rounded-lg border-red-500/20 text-red-400 hover:bg-red-500/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4 mr-1.5" />
                Sign Out
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left Panel: Profile and Folder Creation */}
              <div className="lg:col-span-4 space-y-6">
                {/* Profile Card */}
                <GlassCard className="p-6">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground leading-snug">{user.name}</h3>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-3.5 border-t border-white/[0.04] text-[10px] text-muted-foreground flex justify-between">
                    <span>Status: {userTier}</span>
                    <span className="text-cyan-400 font-medium">
                      {userTier === "Professional Research Tier" ? "Professional" : "Basic"}
                    </span>
                  </div>
                </GlassCard>

                {/* Subscription & Billing Card */}
                <GlassCard className="p-5">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5 mb-3">
                    <CreditCard className="h-4 w-4 text-cyan-400" />
                    Subscription Plan
                  </h3>
                  
                  {userTier === "Free Account" ? (
                    <div className="space-y-3.5">
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Upgrade to get unlimited Reconstitution Protocols, AI Research Assistant guidance, and custom multi-peptide scheduler fridge checklist log downloads.
                      </p>
                      <div className="text-xs font-mono bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-lg space-y-1">
                        <div className="flex justify-between text-foreground">
                          <span>Professional Plan</span>
                          <span className="text-cyan-400 font-bold">€4.99/mo</span>
                        </div>
                        <div className="text-[10px] text-muted-foreground">Renews monthly. Cancel anytime.</div>
                      </div>
                      <Button 
                        onClick={openCheckout}
                        size="sm" 
                        className="w-full text-xs h-9 cursor-pointer bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:brightness-115 text-white font-bold"
                      >
                        Upgrade to Premium
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        Active Professional Subscription
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        All premium features (AI Assistant, Unlimited fridge checklists, Reconstitution dials) are fully unlocked on your device.
                      </p>
                      <div className="text-xs font-mono bg-emerald-500/5 border border-emerald-500/20 p-2.5 rounded-lg text-emerald-400">
                        <span>Renews via Visa (ending in 1024)</span>
                      </div>
                      <Button 
                        onClick={handleDowngrade}
                        variant="outline"
                        size="sm" 
                        className="w-full text-xs h-9 border-white/[0.08] hover:bg-white/[0.04] cursor-pointer"
                      >
                        Cancel Subscription
                      </Button>
                    </div>
                  )}
                </GlassCard>

                {/* Create Collections Folder */}
                <GlassCard className="p-5">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5 mb-3">
                    <FolderPlus className="h-4 w-4 text-cyan-400" />
                    Create Folder
                  </h3>
                  <form onSubmit={handleCreateCollection} className="space-y-2.5">
                    <Input
                      type="text"
                      placeholder="e.g. Anti-aging Research"
                      value={newCollectionName}
                      onChange={(e) => setNewCollectionName(e.target.value)}
                      className="border-white/[0.08] bg-white/[0.02] text-xs h-9"
                    />
                    <Button type="submit" size="sm" className="w-full text-xs h-9 cursor-pointer">
                      Add Folder
                    </Button>
                  </form>
                </GlassCard>
              </div>

              {/* Middle Panel: Collections, Favorites, and Protocols */}
              <div className="lg:col-span-8 space-y-6">
                {/* Folders List */}
                <GlassCard className="p-6">
                  <h2 className="text-lg font-semibold tracking-tight text-foreground flex items-center gap-2 mb-4">
                    <FolderOpen className="h-5 w-5 text-cyan-400" />
                    Research Folders
                  </h2>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {Object.keys(collections).map((folderName) => {
                      const itemCount = collections[folderName]?.length || 0;
                      const isCurrent = selectedCollection === folderName;
                      return (
                        <div
                          key={folderName}
                          onClick={() => setSelectedCollection(isCurrent ? null : folderName)}
                          className={`p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between h-28 ${
                            isCurrent
                              ? "bg-cyan-500/5 border-cyan-500/30 text-cyan-400"
                              : "bg-white/[0.01] border-white/[0.06] hover:bg-white/[0.03] text-foreground"
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold text-sm leading-tight max-w-[150px] line-clamp-2">
                              {folderName}
                            </h4>
                            <button
                              onClick={(e) => handleDeleteCollection(folderName, e)}
                              className="text-muted-foreground hover:text-red-400 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-auto">
                            <span>{itemCount} compounds</span>
                            <span className="flex items-center text-cyan-400 font-medium">
                              Manage <ChevronRight className="h-3 w-3" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected Folder Details */}
                  {selectedCollection && (
                    <div className="mt-6 pt-5 border-t border-white/[0.06] space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">
                          Folder Contents: {selectedCollection}
                        </h3>
                        <span className="text-[10px] text-muted-foreground">
                          {collections[selectedCollection]?.length || 0} items allocated
                        </span>
                      </div>

                      <div className="divide-y divide-white/[0.04]">
                        {collections[selectedCollection]?.length > 0 ? (
                          collections[selectedCollection].map((pepId) => {
                            const pepObj = PEPTIDES_LIST.find(
                              (p) => p.id === pepId || p.name.toLowerCase() === pepId.toLowerCase()
                            );
                            if (!pepObj) return null;
                            return (
                              <div key={pepId} className="py-2.5 flex items-center justify-between text-xs">
                                <div>
                                  <span className="font-bold text-foreground text-sm">{pepObj.name}</span>
                                  <span className="text-muted-foreground block text-[10px]">
                                    {pepObj.researchCategory}
                                  </span>
                                </div>
                                <Link
                                  href={`/library/${pepObj.name.toLowerCase()}`}
                                  className="text-cyan-400 font-semibold hover:underline flex items-center gap-0.5"
                                >
                                  View Profile <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center py-6 text-xs text-muted-foreground">
                            This folder is empty. Go to the library to add compounds to this folder.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </GlassCard>

                {/* Favorites Panel */}
                <GlassCard className="p-6">
                  <h2 className="text-lg font-semibold tracking-tight text-foreground flex items-center gap-2 mb-4">
                    <Star className="h-5 w-5 text-amber-400 fill-amber-500/10" />
                    Your Favorites & Bookmarks
                  </h2>

                  <div className="divide-y divide-white/[0.04]">
                    {favoritePeptides.length > 0 ? (
                      favoritePeptides.map((pep) => (
                        <div key={pep.id} className="py-3 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-foreground text-sm">{pep.name}</span>
                            <span className="text-muted-foreground block text-[10px]">
                              {pep.researchCategory}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            {/* Folder assign selector */}
                            <select
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleAddPeptideToCollection(e.target.value, pep.id);
                                  e.target.value = "";
                                  alert(`Added ${pep.name} to collection folder.`);
                                }
                              }}
                              className="bg-white/[0.03] border border-white/[0.08] rounded px-2 py-1 text-[10px] text-muted-foreground cursor-pointer focus:outline-none"
                            >
                              <option value="" className="bg-slate-900">Add to Folder...</option>
                              {Object.keys(collections).map((name) => (
                                <option key={name} value={name} className="bg-slate-900">{name}</option>
                              ))}
                            </select>
                            
                            <Link
                              href={`/library/${pep.name.toLowerCase()}`}
                              className="text-cyan-400 font-semibold hover:underline"
                            >
                              View
                            </Link>
                            
                            <button
                              onClick={() => handleRemoveBookmark(pep.id)}
                              className="text-muted-foreground hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 text-xs text-muted-foreground">
                        No bookmarks saved yet. Save peptides from the library page.
                      </div>
                    )}
                  </div>
                </GlassCard>

                {/* Dosing Scheduler */}
                <GlassCard className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold tracking-tight text-foreground flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-cyan-400" />
                      Custom Dosing Protocols
                    </h2>
                    <Button
                      onClick={() => setIsCreatingProtocol(!isCreatingProtocol)}
                      size="sm"
                      className="rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                    >
                      {isCreatingProtocol ? (
                        <>
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </>
                      ) : (
                        <>
                          <PlusCircle className="h-3.5 w-3.5" /> Create Protocol
                        </>
                      )}
                    </Button>
                  </div>

                  {isCreatingProtocol && (
                    <form onSubmit={handleCreateProtocol} className="space-y-4 mb-6 p-4 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.01]">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400">Configure Cycle Parameters</h3>
                      
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1">
                          <label className="text-xs text-muted-foreground font-medium">Protocol Name</label>
                          <Input
                            type="text"
                            placeholder="e.g. Muscle Recovery Cycle"
                            value={protocolName}
                            onChange={(e) => setProtocolName(e.target.value)}
                            className="border-white/[0.08] bg-white/[0.02]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs text-muted-foreground font-medium">Target Dose per Injection (mcg)</label>
                          <Input
                            type="number"
                            value={protocolDose}
                            onChange={(e) => setProtocolDose(parseInt(e.target.value) || 0)}
                            className="border-white/[0.08] bg-white/[0.02]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs text-muted-foreground font-medium">Injection Frequency</label>
                          <select
                            value={protocolFrequency}
                            onChange={(e) => setProtocolFrequency(e.target.value)}
                            className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-3 py-2 text-xs text-foreground focus:outline-none cursor-pointer"
                          >
                            <option value="Daily" className="bg-slate-900">Daily (7x a week)</option>
                            <option value="EOD" className="bg-slate-900">Every Other Day (EOD)</option>
                            <option value="5 on / 2 off" className="bg-slate-900">5 Days On / 2 Days Off</option>
                            <option value="Weekly" className="bg-slate-900">Weekly</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs text-muted-foreground font-medium">Cycle Duration (Weeks)</label>
                          <select
                            value={protocolWeeks}
                            onChange={(e) => setProtocolWeeks(parseInt(e.target.value))}
                            className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-3 py-2 text-xs text-foreground focus:outline-none cursor-pointer"
                          >
                            <option value={4} className="bg-slate-900">4 Weeks</option>
                            <option value={8} className="bg-slate-900">8 Weeks</option>
                            <option value={12} className="bg-slate-900">12 Weeks</option>
                            <option value={16} className="bg-slate-900">16 Weeks</option>
                          </select>
                        </div>
                      </div>

                      {/* Peptides selection checklist */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-muted-foreground font-medium block">Select Peptides in Protocol</label>
                        <div className="flex flex-wrap gap-2">
                          {PEPTIDES_LIST.slice(0, 12).map((pep) => {
                            const isSelected = selectedPepIds.includes(pep.name);
                            return (
                              <button
                                key={pep.id}
                                type="button"
                                onClick={() => togglePeptideSelection(pep.name)}
                                className={`px-2.5 py-1 text-[10px] rounded-full border font-medium transition-colors cursor-pointer ${
                                  isSelected
                                    ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400"
                                    : "border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:bg-white/[0.05]"
                                }`}
                              >
                                {pep.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground font-medium">Research Notes</label>
                        <textarea
                          rows={2}
                          placeholder="Lab environment notes, refrigeration rules..."
                          value={protocolNotes}
                          onChange={(e) => setProtocolNotes(e.target.value)}
                          className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
                        />
                      </div>

                      <Button type="submit" size="sm" className="w-full text-xs h-9 cursor-pointer">
                        Save Cycle Schedule
                      </Button>
                    </form>
                  )}

                  {/* Protocols Listing */}
                  <div className="space-y-4">
                    {protocols.length > 0 ? (
                      protocols.map((p) => {
                        const isExpanded = activeProtocolId === p.id;
                        const checkCount = Object.keys(p.checkedDays || {}).length;
                        const totalNeededChecks = p.durationWeeks * 7;
                        const progressPercentage = Math.round((checkCount / totalNeededChecks) * 100);

                        return (
                          <div
                            key={p.id}
                            className="p-4 rounded-xl border border-white/[0.06] bg-white/[0.01] space-y-3"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-sm text-foreground">{p.name}</h4>
                                <p className="text-[10px] text-muted-foreground mt-0.5">
                                  Peptides: {p.peptides.join(" + ")} | Dose: {p.doseMcg}mcg ({p.frequency})
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                {/* Print fridge sheet */}
                                <button
                                  onClick={() => setPrintingProtocol(p)}
                                  className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                                  title="Print checklist schedule"
                                >
                                  <Printer className="h-3.5 w-3.5" /> Print Checklist
                                </button>
                                <button
                                  onClick={() => setActiveProtocolId(isExpanded ? null : p.id)}
                                  className="text-xs font-semibold text-cyan-400 hover:underline cursor-pointer"
                                >
                                  {isExpanded ? "Close Calendar" : "Log / Calendar"}
                                </button>
                                <button
                                  onClick={(e) => handleDeleteProtocol(p.id, e)}
                                  className="text-muted-foreground hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Progress bar */}
                            <div className="space-y-1">
                              <div className="flex justify-between text-[9px] text-muted-foreground">
                                <span>Cycle progress</span>
                                <span>{progressPercentage}% ({checkCount} of {totalNeededChecks} logs)</span>
                              </div>
                              <div className="h-1.5 w-full bg-white/[0.04] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 transition-all duration-300"
                                  style={{ width: `${progressPercentage}%` }}
                                />
                              </div>
                            </div>

                            {/* Expanded Week-by-Week Calendar Sheet */}
                            {isExpanded && (
                              <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-3 animate-fade-in">
                                <h5 className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                                  Cycle Log Tracker ({p.durationWeeks} Weeks)
                                </h5>
                                <p className="text-[9px] text-muted-foreground">
                                  Check off boxes on days when research draws and injections are executed.
                                </p>

                                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                                  {Array.from({ length: p.durationWeeks }).map((_, weekIdx) => {
                                    const weekNum = weekIdx + 1;
                                    return (
                                      <div key={weekNum} className="flex items-center gap-3">
                                        <span className="text-[10px] font-bold text-muted-foreground w-12 shrink-0">
                                          Week {weekNum}
                                        </span>
                                        <div className="grid grid-cols-7 gap-1.5 flex-1">
                                          {Array.from({ length: 7 }).map((_, dayIdx) => {
                                            const dayNum = dayIdx + 1;
                                            const dayLabel = ["M", "T", "W", "T", "F", "S", "S"][dayIdx];
                                            const isChecked = !!p.checkedDays[`${weekNum}-${dayNum}`];
                                            return (
                                              <button
                                                key={dayNum}
                                                onClick={() => handleToggleDay(p.id, weekNum, dayNum)}
                                                title={`Week ${weekNum}, Day ${dayNum}`}
                                                className={`h-7 rounded text-[9px] font-bold flex items-center justify-center border transition-all cursor-pointer ${
                                                  isChecked
                                                    ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400"
                                                    : "border-white/[0.06] bg-white/[0.01] text-muted-foreground hover:bg-white/[0.04]"
                                                }`}
                                              >
                                                {dayLabel}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-6 text-xs text-muted-foreground border border-dashed border-white/[0.05] rounded-xl bg-white/[0.005]">
                        No cycle protocols configured. Click "Create Protocol" above to plan a schedule.
                      </div>
                    )}
                  </div>
                </GlassCard>
              </div>
            </div>
          </div>
        ) : (
          /* ==================== SIGN IN / SIGN UP FORM ==================== */
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Sign In Card */}
            <div>
              <GlassCard className="p-6 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500">
                    <Dna className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground">
                      {isSignUp ? "Create a Research Account" : "Welcome back to PeptideHub"}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {isSignUp ? "Sign up to track custom folders" : "Sign in or create an account"}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleAuth} className="space-y-4">
                  {isSignUp && (
                    <div className="space-y-2">
                      <label htmlFor="displayName" className="text-sm font-medium">Researcher Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="displayName"
                          type="text"
                          placeholder="Dr. Alex Carter"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          className="pl-10 border-white/[0.08] bg-white/[0.03]"
                        />
                      </div>
                    </div>
                  )}
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="researcher@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 border-white/[0.08] bg-white/[0.03]"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 border-white/[0.08] bg-white/[0.03]"
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 font-semibold text-white shadow-lg cursor-pointer">
                    {isSignUp ? "Sign Up" : "Sign In"}
                  </Button>

                  <div className="relative my-4">
                    <Separator className="bg-white/[0.08]" />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-950 px-3 text-xs text-muted-foreground">
                      or continue with
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const loggedUser = { name: "Google Researcher", email: "google@peptidehub.org" };
                      localStorage.setItem("userSession", JSON.stringify(loggedUser));
                      setUser(loggedUser);
                    }}
                    className="w-full rounded-xl border-white/[0.1] bg-white/[0.03] cursor-pointer"
                  >
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                      <g transform="matrix(1, 0, 0, 1, 0, 0)">
                        <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1l3.12,2.42c1.83,-1.69 2.89,-4.17 2.89,-7.1C21.35,11.83 21.28,11.44 21.35,11.1z" fill="#4285F4" />
                        <path d="M12,20.62c2.43,0 4.47,-0.81 5.96,-2.18l-3.12,-2.42c-0.87,0.58 -1.97,0.92 -2.84,0.92 -2.18,0 -4.03,-1.48 -4.69,-3.46L4.09,16.03C5.56,18.96 8.59,20.62 12,20.62z" fill="#34A853" />
                        <path d="M7.31,13.48c-0.17,-0.5 -0.27,-1.02 -0.27,-1.48s0.1,-0.99 0.27,-1.48L4.09,8.09C3.39,9.47 3,11.02 3,12s0.39,2.53 1.09,3.91L7.31,13.48z" fill="#FBBC05" />
                        <path d="M12,6.07c1.33,0 2.51,0.46 3.45,1.35l2.58,-2.58C16.47,3.37 14.43,2.62 12,2.62c-3.41,0 -6.44,1.66 -7.91,4.59l3.22,2.49C7.97,7.55 9.82,6.07 12,6.07z" fill="#EA4335" />
                      </g>
                    </svg>
                    Google Account
                  </Button>

                  <p className="text-center text-xs text-muted-foreground mt-4">
                    {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
                    <span
                      onClick={() => setIsSignUp(!isSignUp)}
                      className="cursor-pointer text-cyan-400 hover:underline"
                    >
                      {isSignUp ? "Sign in" : "Sign up"}
                    </span>
                  </p>
                </form>
              </GlassCard>
            </div>

            {/* Features Benefit Card */}
            <div>
              <GlassCard className="p-6 sm:p-8 h-full flex flex-col justify-between">
                <div>
                  <h2 className="mb-4 font-semibold text-foreground">Account Benefits</h2>
                  <div className="space-y-4">
                    {[
                      {
                        icon: Bookmark,
                        title: "Save Peptides",
                        description: "Bookmark peptides for quick access and build your personal research library.",
                      },
                      {
                        icon: Star,
                        title: "Favorites",
                        description: "Mark your favorite compounds and studies for easy reference.",
                      },
                      {
                        icon: FolderOpen,
                        title: "Collections",
                        description: "Organize research into custom folders and assign compounds.",
                      },
                    ].map((feature) => (
                      <div key={feature.title} className="flex gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.05]">
                          <feature.icon className="h-4 w-4 text-cyan-400" />
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-foreground">{feature.title}</h3>
                          <p className="text-xs text-muted-foreground">{feature.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        )}
      </div>

      {/* 
        ==================== PREMIUM CHECKOUT MODAL OVERLAY ==================== 
      */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <GlassCard className="max-w-md w-full p-6 relative border-cyan-500/30 shadow-[0_0_24px_rgba(6,182,212,0.15)] bg-slate-950/95">
            {checkoutSuccess ? (
              <div className="text-center py-6 space-y-5 flex flex-col items-center">
                {/* Sick SVG Molecular Success Animation */}
                <div className="relative w-36 h-36 flex items-center justify-center">
                  {/* Glowing background circles with pulse/spin effects */}
                  <div className="absolute inset-0 rounded-full bg-emerald-500/5 border border-emerald-500/10 animate-[ping_2s_infinite]" />
                  <div className="absolute inset-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 animate-[pulse_1.5s_infinite]" />
                  <div className="absolute inset-8 rounded-full bg-slate-900 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]" />
                  
                  {/* Chemical geometry network lines */}
                  <svg className="absolute inset-0 w-full h-full animate-[spin_12s_linear_infinite]" viewBox="0 0 100 100">
                    <circle cx="50" cy="15" r="3" className="fill-emerald-400" />
                    <circle cx="85" cy="35" r="3.5" className="fill-emerald-300" />
                    <circle cx="80" cy="75" r="3" className="fill-teal-400" />
                    <circle cx="20" cy="75" r="4" className="fill-emerald-400 animate-pulse" />
                    <circle cx="15" cy="35" r="2.5" className="fill-teal-300" />
                    
                    {/* Connecting dashed molecular bonds */}
                    <line x1="50" y1="15" x2="85" y2="35" className="stroke-emerald-500/40 stroke-[1] stroke-dasharray-[3,3]" />
                    <line x1="85" y1="35" x2="80" y2="75" className="stroke-emerald-500/40 stroke-[1] stroke-dasharray-[3,3]" />
                    <line x1="80" y1="75" x2="20" y2="75" className="stroke-teal-500/40 stroke-[1] stroke-dasharray-[3,3]" />
                    <line x1="20" y1="75" x2="15" y2="35" className="stroke-emerald-500/40 stroke-[1] stroke-dasharray-[3,3]" />
                    <line x1="15" y1="35" x2="50" y2="15" className="stroke-teal-500/40 stroke-[1] stroke-dasharray-[3,3]" />
                    <line x1="50" y1="50" x2="50" y2="15" className="stroke-emerald-500/30 stroke-[0.75]" />
                    <line x1="50" y1="50" x2="85" y2="35" className="stroke-emerald-500/30 stroke-[0.75]" />
                    <line x1="50" y1="50" x2="80" y2="75" className="stroke-emerald-500/30 stroke-[0.75]" />
                    <line x1="50" y1="50" x2="20" y2="75" className="stroke-emerald-500/30 stroke-[0.75]" />
                    <line x1="50" y1="50" x2="15" y2="35" className="stroke-emerald-500/30 stroke-[0.75]" />
                  </svg>

                  {/* Confetti / Particle drift */}
                  <div className="absolute top-2 left-6 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <div className="absolute bottom-4 right-8 w-1 h-1 rounded-full bg-teal-400 animate-ping [animation-delay:0.7s]" />
                  <div className="absolute top-10 right-4 w-1.5 h-1.5 rounded-full bg-emerald-300 animate-ping [animation-delay:1.2s]" />

                  {/* SVG Checkmark drawing animation */}
                  <svg className="z-10 w-10 h-10 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path 
                      d="M20 6L9 17L4 12" 
                      className="animate-[dash_0.8s_ease-out_forwards]"
                      style={{
                        strokeDasharray: 30,
                        strokeDashoffset: 30,
                      }}
                    />
                  </svg>
                  
                  {/* Inline keyframe styles to animate the checkmark drawing itself */}
                  <style dangerouslySetInnerHTML={{__html: `
                    @keyframes dash {
                      to {
                        stroke-dashoffset: 0;
                      }
                    }
                  `}} />
                </div>
                
                <div className="space-y-1.5">
                  <h3 className="text-xl font-bold text-foreground flex items-center justify-center gap-1.5">
                    <Sparkles className="h-5 w-5 text-emerald-400 animate-pulse" />
                    Access Upgraded
                  </h3>
                  <p className="text-xs text-muted-foreground max-w-[280px]">
                    Your account has successfully unlocked the **Professional Research Tier**.
                  </p>
                </div>

                <Button 
                  onClick={() => setShowCheckout(false)} 
                  className="w-full text-xs h-9 cursor-pointer mt-4 bg-emerald-500 hover:bg-emerald-600 border border-emerald-400/20 text-white font-bold shadow-[0_0_15px_rgba(16,185,129,0.25)] transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  Enter Professional Workspace
                </Button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="flex justify-between items-center border-b border-white/[0.06] pb-3 mb-2">
                  <h3 className="font-bold text-foreground text-sm flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-cyan-400" />
                    Secure Billing Checkout
                  </h3>
                  <button 
                    type="button"
                    onClick={() => setShowCheckout(false)}
                    className="text-muted-foreground hover:text-foreground text-xs font-mono cursor-pointer"
                  >
                    CLOSE
                  </button>
                </div>

                <div className="text-xs font-mono bg-white/[0.02] border border-white/[0.04] p-3 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="text-muted-foreground block text-[9px] uppercase tracking-wider">SELECTED PLAN</span>
                    <span className="text-foreground font-bold">Professional Research Tier</span>
                  </div>
                  <span className="text-cyan-400 font-bold text-sm">€4.99/mo</span>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Cardholder Name</label>
                    <Input 
                      type="text" 
                      placeholder="e.g. Dr. John Doe"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="border-white/[0.08] bg-white/[0.02] text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Card Number</label>
                    <div className="relative">
                      <Input 
                        type="text" 
                        maxLength={19}
                        placeholder="0000 0000 0000 0000"
                        required
                        value={cardNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").match(/.{1,4}/g)?.join(" ") || "";
                          setCardNumber(val);
                        }}
                        className="border-white/[0.08] bg-white/[0.02] text-xs h-9 pl-9"
                      />
                      <CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground/60" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Expiration Date</label>
                      <Input 
                        type="text" 
                        maxLength={5}
                        placeholder="MM/YY"
                        required
                        value={cardExpiry}
                        onChange={(e) => {
                          let val = e.target.value.replace(/\D/g, "");
                          if (val.length > 2) {
                            val = val.substring(0, 2) + "/" + val.substring(2, 4);
                          }
                          setCardExpiry(val);
                        }}
                        className="border-white/[0.08] bg-white/[0.02] text-xs h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">CVC Security Code</label>
                      <Input 
                        type="password" 
                        maxLength={3}
                        placeholder="000"
                        required
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ""))}
                        className="border-white/[0.08] bg-white/[0.02] text-xs h-9"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 text-[10px] text-muted-foreground leading-normal flex items-start gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Payments are processed securely via SSL encryption. Simulated lab payment portal.</span>
                </div>

                <Button 
                  type="submit" 
                  disabled={checkoutLoading}
                  className="w-full text-xs h-9 cursor-pointer bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 font-bold text-white flex items-center justify-center gap-1.5"
                >
                  {checkoutLoading ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing Secure Payment...
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" /> Confirm & Pay €4.99
                    </>
                  )}
                </Button>
              </form>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}
