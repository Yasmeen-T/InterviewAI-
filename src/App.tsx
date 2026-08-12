/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Loader2, Sparkles, BookOpen, Brain, Trophy, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { generateInterviewQuestions, type InterviewQuestion, type InterviewQuestionsResponse } from '@/src/lib/gemini';

export default function App() {
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<InterviewQuestionsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const result = await generateInterviewQuestions(role);
      setData(result);
    } catch (err) {
      console.error(err);
      setError('Failed to generate questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'Basic': return <BookOpen className="w-4 h-4" />;
      case 'Intermediate': return <Brain className="w-4 h-4" />;
      case 'Advanced': return <Trophy className="w-4 h-4" />;
      default: return null;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Basic': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Intermediate': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Advanced': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return '';
    }
  };

  const groupedQuestions = data?.questions.reduce((acc, q) => {
    if (!acc[q.level]) acc[q.level] = [];
    acc[q.level].push(q);
    return acc;
  }, {} as Record<string, InterviewQuestion[]>);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">InterviewAI</h1>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-500">
            <a href="#" className="hover:text-blue-600 transition-colors">How it works</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Resources</a>
            <Button variant="outline" size="sm" className="rounded-full">Sign In</Button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12 md:py-20">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4"
          >
            Master Your Next <span className="text-blue-600">Interview</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto"
          >
            Generate tailored interview questions for any role. From entry-level basics to expert-level challenges.
          </motion.p>
        </div>

        {/* Search Form */}
        <Card className="max-w-2xl mx-auto mb-16 border-none shadow-xl shadow-blue-100/50 overflow-hidden">
          <CardContent className="p-2">
            <form onSubmit={handleGenerate} className="flex flex-col md:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input 
                  placeholder="Enter role (e.g. Senior Frontend Engineer)" 
                  className="h-14 pl-12 border-none focus-visible:ring-0 text-lg"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={loading}
                />
              </div>
              <Button 
                type="submit" 
                className="h-14 px-8 bg-blue-600 hover:bg-blue-700 text-lg font-semibold rounded-xl transition-all active:scale-95"
                disabled={loading || !role.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Questions'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-8 w-48 rounded-full" />
                  <div className="grid gap-4">
                    {[1, 2, 3].map((j) => (
                      <Skeleton key={j} className="h-24 w-full rounded-2xl" />
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          ) : data ? (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex items-center justify-between border-b pb-4">
                <h3 className="text-2xl font-bold flex items-center gap-2">
                  Questions for <span className="text-blue-600">{data.role}</span>
                </h3>
                <Badge variant="outline" className="px-3 py-1 rounded-full text-sm font-medium">
                  {data.questions.length} Questions Generated
                </Badge>
              </div>

              {['Basic', 'Intermediate', 'Advanced'].map((level) => (
                <div key={level} className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${getLevelColor(level)}`}>
                      {getLevelIcon(level)}
                    </div>
                    <h4 className="text-xl font-bold">{level} Level</h4>
                  </div>

                  <div className="grid gap-4">
                    {groupedQuestions?.[level]?.map((q, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <Card className="border-none shadow-sm hover:shadow-md transition-shadow group overflow-hidden">
                          <Accordion type="single" collapsible>
                            <AccordionItem value="item-1" className="border-none">
                              <AccordionTrigger className="px-6 py-6 hover:no-underline group-data-[state=open]:bg-gray-50 transition-colors">
                                <div className="flex items-start gap-4 text-left">
                                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                    {idx + 1}
                                  </span>
                                  <span className="text-lg font-medium leading-tight pt-1 pr-4">
                                    {q.question}
                                  </span>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="px-6 pb-6 pt-2 bg-gray-50/50">
                                <div className="pl-12 space-y-4">
                                  <div className="flex items-start gap-3">
                                    <div className="mt-1 p-1 bg-green-100 rounded text-green-700">
                                      <ChevronRight className="w-4 h-4" />
                                    </div>
                                    <div className="space-y-2">
                                      <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Suggested Answer</p>
                                      <p className="text-gray-700 leading-relaxed text-lg">
                                        {q.answer}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          ) : error ? (
            <motion.div 
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="bg-red-50 text-red-600 p-4 rounded-2xl inline-block mb-4">
                {error}
              </div>
              <Button onClick={() => setError(null)} variant="outline">Try Again</Button>
            </motion.div>
          ) : (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 opacity-40"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                  <Search className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-xl font-medium">Enter a role to start generating questions</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white py-12 mt-20">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-900 rounded flex items-center justify-center">
              <Sparkles className="text-white w-4 h-4" />
            </div>
            <span className="font-bold">InterviewAI</span>
          </div>
          <p className="text-sm text-gray-500">© 2026 InterviewAI. Powered by Gemini.</p>
          <div className="flex gap-6 text-sm font-medium text-gray-500">
            <a href="#" className="hover:text-blue-600">Privacy</a>
            <a href="#" className="hover:text-blue-600">Terms</a>
            <a href="#" className="hover:text-blue-600">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

