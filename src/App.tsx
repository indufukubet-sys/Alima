/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Globe,
  Chrome,
  Search,
  Send,
  Bookmark,
  Settings,
  Share2,
  ExternalLink,
  Copy,
  Check,
  MessageSquare,
  Zap,
  Download,
  Code,
  Bot,
  User,
  Trash2,
  RefreshCw,
  HelpCircle,
  Layers,
  ArrowRight,
  ShieldCheck,
  Star
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  grounding?: {
    searchQueries: string[];
    chunks: Array<{ web?: { uri?: string; title?: string } }>;
  };
}

interface PromptTemplate {
  id: string;
  category: string;
  title: string;
  prompt: string;
  icon: string;
}

const INITIAL_PROMPTS: PromptTemplate[] = [
  {
    id: '1',
    category: 'Research & Web',
    title: 'Latest Tech & AI Trends',
    prompt: 'Search the web for the most recent breakthroughs in artificial intelligence and summarize the top 3 trends in 2026.',
    icon: 'Globe'
  },
  {
    id: '2',
    category: 'Coding & Web',
    title: 'Create a Chrome Extension',
    prompt: 'Write a manifest.json and popup.html for a lightweight browser extension that summarizes the current webpage.',
    icon: 'Code'
  },
  {
    id: '3',
    category: 'Analysis',
    title: 'Market Analysis & Facts',
    prompt: 'What are the current global renewable energy capacity milestones as reported in recent news?',
    icon: 'Zap'
  },
  {
    id: '4',
    category: 'Productivity',
    title: 'Smart Writing & Synthesis',
    prompt: 'Synthesize the pros and cons of remote work models based on recent economic studies.',
    icon: 'Sparkles'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'extension' | 'prompts' | 'settings'>('chat');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: 'Hello! I am **ALYA** (A🩵), your intelligent AI assistant powered by Gemini and Google Search. How can I assist you across the web today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useSearch, setUseSearch] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [systemTone, setSystemTone] = useState('Warm & Intuitive');
  const [selectedModel, setSelectedModel] = useState('gemini-4-hydrogen');
  const [isInstalled, setIsInstalled] = useState(false);
  const [browserPreviewUrl, setBrowserPreviewUrl] = useState('https://news.google.com');
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      const apiMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          useSearch,
          systemInstruction: `You are ALYA (A🩵), an elite AI assistant powered by Gemini and Google Search. Tone: ${systemTone}. Always provide clear, well-structured, and accurate responses.`
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch AI response');

      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        grounding: data.grounding
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: `⚠️ Sorry, I encountered an error connecting to Gemini & Google Search: ${err.message}. Please check your connection or API key settings.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        content: 'Conversation reset. How can ALYA help you now?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      {/* Top Bar Contract (3 zones) */}
      <header className="sticky top-0 z-50 flex items-center justify-between gap-8 px-6 py-3.5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('chat')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20 font-bold text-base tracking-tight">
            A🩵
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-sky-500 to-indigo-600 bg-clip-text text-transparent">
              ALYA
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium -mt-1">
              Gemini & Google Search
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'chat'
                ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            AI Workspace
          </button>
          <button
            onClick={() => setActiveTab('extension')}
            className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              activeTab === 'extension'
                ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Chrome className="w-4 h-4 text-sky-500" />
            Chrome & Web Link
          </button>
          <button
            onClick={() => setActiveTab('prompts')}
            className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'prompts'
                ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Prompt Library
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'settings'
                ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Settings
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('extension')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-600 rounded-lg hover:opacity-90 transition-all shadow-sm shadow-sky-500/25 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Get Chrome Extension</span>
          </button>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
            {/* Sidebar / Quick Prompts & Grounding Controls */}
            <div className="w-full lg:w-80 flex flex-col gap-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Search & Controls
                </span>
                <button
                  onClick={clearChat}
                  title="Clear chat"
                  className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Google Search Grounding Toggle */}
              <div className="flex items-center justify-between p-3 bg-sky-50/50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/50 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-600 dark:text-sky-400">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Google Search Grounding
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Real-time web data
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setUseSearch(!useSearch)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    useSearch ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      useSearch ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex-1 flex flex-col gap-3 overflow-y-auto">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Quick Starters
                </span>
                <div className="flex flex-col gap-2">
                  {INITIAL_PROMPTS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSendMessage(p.prompt)}
                      className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-sky-50/30 dark:hover:bg-sky-950/20 transition-all group"
                    >
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {p.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Extension Web Banner in Sidebar */}
              <div className="p-3.5 bg-gradient-to-br from-indigo-500/10 via-sky-500/10 to-transparent border border-sky-500/20 rounded-xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-semibold text-xs">
                  <Chrome className="w-4 h-4" />
                  <span>ALYA on Chrome & Web</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Access A🩵 on any website with our Chrome extension or link bookmarklet.
                </p>
                <button
                  onClick={() => setActiveTab('extension')}
                  className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 mt-1"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Chat Box Area */}
            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              {/* Chat Header */}
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-600 dark:text-sky-400 font-bold text-sm">
                    A🩵
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      ALYA Chat Workspace
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Powered by Gemini & Google Search Grounding
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Ready</span>
                </div>
              </div>

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-4 max-w-3xl ${
                      msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        msg.role === 'user'
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                          : 'bg-gradient-to-br from-sky-400 to-indigo-600 text-white shadow-md shadow-sky-500/20 font-bold text-xs'
                      }`}
                    >
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : 'A🩵'}
                    </div>

                    <div className="flex flex-col gap-2 max-w-[calc(100%-3rem)]">
                      <div
                        className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                          msg.role === 'user'
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-tr-none'
                            : 'bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 rounded-tl-none border border-slate-200/60 dark:border-slate-700/60'
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{msg.content}</div>

                        {/* Grounding Sources Citations if present */}
                        {msg.grounding && msg.grounding.chunks && msg.grounding.chunks.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-col gap-2">
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                              <Globe className="w-3 h-3 text-sky-500" />
                              Google Search Sources & Citations
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.grounding.chunks.map((chunk, idx) => {
                                const uri = chunk.web?.uri;
                                const title = chunk.web?.title || uri;
                                if (!uri) return null;
                                return (
                                  <a
                                    key={idx}
                                    href={uri}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-sky-600 dark:text-sky-400 hover:underline max-w-[240px] truncate"
                                  >
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                    <span className="truncate">{title}</span>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      <div
                        className={`flex items-center gap-3 text-[11px] text-slate-400 px-1 ${
                          msg.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {msg.role === 'model' && (
                          <button
                            onClick={() => handleCopy(msg.content, msg.id)}
                            className="hover:text-sky-500 transition-colors flex items-center gap-1"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-500" />
                                <span className="text-emerald-500">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-4 max-w-3xl mr-auto">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md">
                      A🩵
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm flex items-center gap-3">
                      <RefreshCw className="w-4 h-4 animate-spin text-sky-500" />
                      <span>ALYA is searching Google & reasoning with Gemini...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 shadow-sm focus-within:border-sky-500 transition-all"
                >
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask ALYA anything or search the web..."
                    className="flex-1 bg-transparent border-none outline-none text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setUseSearch(!useSearch)}
                      title={useSearch ? 'Search grounding active' : 'Search grounding inactive'}
                      className={`p-2 rounded-xl transition-colors ${
                        useSearch
                          ? 'bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400'
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Globe className="w-4 h-4" />
                    </button>
                    <button
                      type="submit"
                      disabled={!inputMessage.trim() || isLoading}
                      className="p-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
                <div className="flex items-center justify-between px-2 pt-2 text-[11px] text-slate-400">
                  <span>ALYA can make mistakes. Verify important info via search grounding.</span>
                  <span>Gemini 4 + Google Search</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Chrome & Web Links ("ALYA Everywhere") Tab */}
        {activeTab === 'extension' && (
          <div className="flex-1 flex flex-col gap-8 py-4">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-full text-xs font-semibold text-sky-600 dark:text-sky-400 mb-4">
                <Chrome className="w-3.5 h-3.5" />
                Available on Chrome & All Web Sites via Link
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-4">
                Take ALYA (A🩵) With You Everywhere
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-400">
                Whether you are browsing Google Chrome, Edge, Safari, or reading articles across the web, ALYA is instantly accessible via our browser extension or instant web link.
              </p>
            </div>

            {/* Grid of Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Chrome Extension Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-600 dark:text-sky-400">
                      <Chrome className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1 rounded-full text-xs font-semibold text-amber-600 dark:text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>4.9 (120k+ users)</span>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                    Google Chrome Extension
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                    Install ALYA directly into Chrome for 1-click webpage summarization, side-panel chat, and instant search grounding on any tab.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsInstalled(true)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition-all ${
                      isInstalled
                        ? 'bg-emerald-500 text-white'
                        : 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white hover:opacity-90'
                    }`}
                  >
                    {isInstalled ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>ALYA Installed in Chrome</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Add to Chrome (Free)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Web Link & Companion Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <Globe className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 rounded-full">
                      Universal Link
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                    Embed on Any Web Site via Link
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                    Access ALYA on any website instantly via shareable URL or by embedding our lightweight floating widget script.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      alert('ALYA link copied to clipboard!');
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                  >
                    <Share2 className="w-4 h-4 text-sky-500" />
                    <span>Copy Web Link</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Web Companion Preview Simulation */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Live Web Companion Simulator
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Test how ALYA floats and assists on any external website URL.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={browserPreviewUrl}
                    onChange={(e) => setBrowserPreviewUrl(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg w-64 text-slate-700 dark:text-slate-300 outline-none"
                  />
                  <button
                    onClick={() => setIsWidgetOpen(!isWidgetOpen)}
                    className="px-3 py-1.5 text-xs font-semibold bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-all"
                  >
                    {isWidgetOpen ? 'Hide ALYA Widget' : 'Launch ALYA Widget'}
                  </button>
                </div>
              </div>

              {/* Simulated Browser Frame */}
              <div className="relative h-96 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
                <div className="px-4 py-2.5 bg-slate-200 dark:bg-slate-900 border-b border-slate-300 dark:border-slate-800 flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  </div>
                  <div className="flex-1 mx-4 bg-white dark:bg-slate-800 px-3 py-1 rounded-md text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 truncate">
                    <Globe className="w-3.5 h-3.5 text-sky-500" />
                    <span>{browserPreviewUrl}</span>
                  </div>
                </div>

                <div className="flex-1 p-6 flex flex-col justify-center items-center text-center">
                  <h4 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Browsing {browserPreviewUrl}
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                    This simulates any external website. Notice the floating ALYA assistant badge in the bottom-right corner! Click it to ask questions about this page.
                  </p>
                </div>

                {/* Floating Widget */}
                {isWidgetOpen && (
                  <div className="absolute bottom-4 right-4 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-20 animate-in fade-in slide-in-from-bottom-4">
                    <div className="px-4 py-3 bg-gradient-to-r from-sky-500 to-indigo-600 text-white flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-sm">
                        <span>A🩵</span>
                        <span>ALYA Companion</span>
                      </div>
                      <button
                        onClick={() => setIsWidgetOpen(false)}
                        className="text-white/80 hover:text-white text-xs font-bold"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="p-4 h-48 overflow-y-auto text-xs text-slate-600 dark:text-slate-300 flex flex-col gap-2">
                      <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl">
                        Hi! I am ALYA. I can summarize this page or answer any questions using Google Search and Gemini.
                      </div>
                    </div>
                    <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Ask about this page..."
                        className="flex-1 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-xs outline-none text-slate-800 dark:text-slate-200"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && (e.target as HTMLInputElement).value) {
                            alert('ALYA analyzed this page with Gemini & Google Search!');
                            (e.target as HTMLInputElement).value = '';
                          }
                        }}
                      />
                      <button
                        onClick={() => alert('ALYA analyzed this page with Gemini & Google Search!')}
                        className="p-1.5 bg-sky-500 text-white rounded-lg"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Prompt Library Tab */}
        {activeTab === 'prompts' && (
          <div className="flex-1 flex flex-col gap-6 py-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-2">
                ALYA Prompt Library
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Curated high-performance prompts designed to get the most out of Gemini and Google Search grounding.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {INITIAL_PROMPTS.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50 px-2.5 py-1 rounded-full">
                        {p.category}
                      </span>
                      <Sparkles className="w-4 h-4 text-sky-500" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {p.prompt}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('chat');
                      handleSendMessage(p.prompt);
                    }}
                    className="flex items-center justify-center gap-2 w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-600 rounded-xl text-xs font-semibold transition-all"
                  >
                    <span>Run in ALYA Chat</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="flex-1 flex flex-col gap-6 max-w-2xl py-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-2">
                ALYA Settings
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Configure your AI model preferences, tone, and search grounding behaviors.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  AI Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 outline-none"
                >
                  <option value="gemini-4-hydrogen">Gemini 4 Hydrogen (Recommended for General & Search)</option>
                  <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite (Fastest)</option>
                  <option value="gemini-4-neon">Gemini 4 Neon (Advanced Complex Reasoning)</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Assistant Tone
                </label>
                <select
                  value={systemTone}
                  onChange={(e) => setSystemTone(e.target.value)}
                  className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 outline-none"
                >
                  <option value="Warm & Intuitive">Warm & Intuitive (Default)</option>
                  <option value="Professional Analyst">Professional & Analytical</option>
                  <option value="Concise & Direct">Concise & Direct</option>
                  <option value="Creative & Expressive">Creative & Expressive</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Default Search Grounding
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Automatically include Google Search results in new chats
                  </div>
                </div>
                <button
                  onClick={() => setUseSearch(!useSearch)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    useSearch ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      useSearch ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
        ALYA (A🩵) · Powered by Gemini & Google Search Grounding · Available on Chrome and web
      </footer>
    </div>
  );
}
