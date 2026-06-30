import React, { useState } from 'react';
import { BookOpen, Plus, Sparkles, ChevronRight, ChevronLeft, RefreshCw, Trash2, Check, HelpCircle, Loader2 } from 'lucide-react';
import { FlashcardDeck, Flashcard, Note } from '../types';

interface FlashcardStudyProps {
  decks: FlashcardDeck[];
  notes: Note[];
  onDecksChange: (decks: FlashcardDeck[]) => void;
  activeDeckId?: string;
}

export default function FlashcardStudy({ decks, notes, onDecksChange, activeDeckId }: FlashcardStudyProps) {
  // Deck selection & view state
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(activeDeckId || (decks[0]?.id || null));
  const [isCreatingDeck, setIsCreatingDeck] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');
  const [newDeckDesc, setNewDeckDesc] = useState('');

  // Individual card review state
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Manual card addition
  const [cardQuestion, setCardQuestion] = useState('');
  const [cardAnswer, setCardAnswer] = useState('');

  // AI Flashcard Generation state
  const [aiTopic, setAiTopic] = useState('');
  const [selectedNoteIdForAi, setSelectedNoteIdForAi] = useState('');
  const [cardCount, setCardCount] = useState(5);
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorAi, setErrorAi] = useState<string | null>(null);

  // Sync selectedDeckId if activeDeckId changes from parent
  React.useEffect(() => {
    if (activeDeckId) {
      setSelectedDeckId(activeDeckId);
      setCurrentCardIdx(0);
      setIsFlipped(false);
    }
  }, [activeDeckId]);

  const activeDeck = decks.find(d => d.id === selectedDeckId);

  const handleCreateDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckName.trim()) return;

    const newDeck: FlashcardDeck = {
      id: 'deck_' + Math.random().toString(36).substr(2, 9),
      name: newDeckName.trim(),
      description: newDeckDesc.trim(),
      cards: [],
      createdAt: new Date().toISOString()
    };

    onDecksChange([...decks, newDeck]);
    setSelectedDeckId(newDeck.id);
    setNewDeckName('');
    setNewDeckDesc('');
    setIsCreatingDeck(false);
  };

  const handleDeleteDeck = (deckId: string) => {
    const updated = decks.filter(d => d.id !== deckId);
    onDecksChange(updated);
    if (selectedDeckId === deckId) {
      setSelectedDeckId(updated[0]?.id || null);
      setCurrentCardIdx(0);
      setIsFlipped(false);
    }
  };

  const handleAddManualCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeckId || !cardQuestion.trim() || !cardAnswer.trim()) return;

    const newCard: Flashcard = {
      id: 'card_' + Math.random().toString(36).substr(2, 9),
      question: cardQuestion.trim(),
      answer: cardAnswer.trim()
    };

    const updated = decks.map(d => {
      if (d.id === selectedDeckId) {
        return { ...d, cards: [...d.cards, newCard] };
      }
      return d;
    });

    onDecksChange(updated);
    setCardQuestion('');
    setCardAnswer('');
  };

  const handleDeleteCard = (cardId: string) => {
    if (!selectedDeckId) return;

    const updated = decks.map(d => {
      if (d.id === selectedDeckId) {
        const nextCards = d.cards.filter(c => c.id !== cardId);
        return { ...d, cards: nextCards };
      }
      return d;
    });

    onDecksChange(updated);
    if (currentCardIdx >= (activeDeck?.cards.length || 1) - 1) {
      setCurrentCardIdx(Math.max(0, (activeDeck?.cards.length || 1) - 2));
    }
    setIsFlipped(false);
  };

  const handleGenerateAiCards = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic && !selectedNoteIdForAi) {
      setErrorAi('Please enter a custom topic or select one of your notes.');
      return;
    }

    setLoadingAi(true);
    setErrorAi(null);

    try {
      let noteContent = '';
      let chosenTopic = aiTopic;

      if (selectedNoteIdForAi) {
        const foundNote = notes.find(n => n.id === selectedNoteIdForAi);
        if (foundNote) {
          noteContent = foundNote.content;
          chosenTopic = foundNote.title;
        }
      }

      const response = await fetch('/api/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: chosenTopic,
          noteContent,
          count: cardCount
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate flashcards');
      }

      const cards: Array<{ question: string; answer: string }> = await response.json();

      const newCards: Flashcard[] = cards.map(c => ({
        id: 'card_' + Math.random().toString(36).substr(2, 9),
        question: c.question,
        answer: c.answer
      }));

      // Find or create a deck for this AI session
      let targetDeckId = selectedDeckId;
      let nextDecks = [...decks];

      if (!targetDeckId) {
        const newDeck: FlashcardDeck = {
          id: 'deck_' + Math.random().toString(36).substr(2, 9),
          name: chosenTopic || 'AI Generated Study Deck',
          description: `Automatically created by AI Coach from '${chosenTopic || 'custom study guide'}'`,
          cards: [],
          createdAt: new Date().toISOString()
        };
        nextDecks.push(newDeck);
        targetDeckId = newDeck.id;
      }

      const finalDecks = nextDecks.map(d => {
        if (d.id === targetDeckId) {
          return { ...d, cards: [...d.cards, ...newCards] };
        }
        return d;
      });

      onDecksChange(finalDecks);
      setSelectedDeckId(targetDeckId);
      setAiTopic('');
      setSelectedNoteIdForAi('');
      setErrorAi(null);
    } catch (err: any) {
      console.error(err);
      setErrorAi(err.message || 'Error communicating with Gemini Flashcard generator.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="flashcard-study-view">
      {/* Side Deck List */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4.5 h-4.5 text-indigo-600" />
              My Study Decks
            </h3>
            <button
              onClick={() => setIsCreatingDeck(!isCreatingDeck)}
              className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg transition"
              title="Create new deck"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {isCreatingDeck && (
            <form onSubmit={handleCreateDeck} className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
              <div>
                <input
                  type="text"
                  required
                  placeholder="Deck Name (e.g., Biology 101)"
                  value={newDeckName}
                  onChange={(e) => setNewDeckName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Description"
                  value={newDeckDesc}
                  onChange={(e) => setNewDeckDesc(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingDeck(false)}
                  className="px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-1 text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                >
                  Create
                </button>
              </div>
            </form>
          )}

          {decks.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">No decks available. Create one manually or use AI below!</p>
          ) : (
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {decks.map(deck => (
                <div
                  key={deck.id}
                  onClick={() => {
                    setSelectedDeckId(deck.id);
                    setCurrentCardIdx(0);
                    setIsFlipped(false);
                  }}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-200 flex justify-between items-center group ${
                    selectedDeckId === deck.id
                      ? 'border-indigo-600/30 bg-indigo-50/70 text-indigo-950 font-semibold shadow-2xs'
                      : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/80 text-slate-700'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <h4 className="text-xs font-bold truncate font-display">{deck.name}</h4>
                    <p className="text-[10px] text-slate-400 font-medium font-mono uppercase mt-0.5">{deck.cards.length} Cards</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteDeck(deck.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg shrink-0 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Deck Generator Panel */}
        <div className="bg-gradient-to-br from-indigo-950 via-slate-950 to-indigo-950 text-white p-5 rounded-2xl shadow-md border border-slate-800/80 space-y-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4.5 h-4.5 text-indigo-400 animate-pulse" />
            <h3 className="font-bold text-sm text-indigo-100 font-display">AI Flashcard Generator</h3>
          </div>

          <form onSubmit={handleGenerateAiCards} className="space-y-3.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Method 1: Enter Topic</label>
              <input
                type="text"
                placeholder="e.g. Mitosis Phases, Big-O Notation"
                value={aiTopic}
                onChange={(e) => {
                  setAiTopic(e.target.value);
                  setSelectedNoteIdForAi(''); // Clear notes option if typing topic
                }}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
              />
            </div>

            {notes.length > 0 && (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Method 2: From Notes</label>
                <select
                  value={selectedNoteIdForAi}
                  onChange={(e) => {
                    setSelectedNoteIdForAi(e.target.value);
                    setAiTopic(''); // Clear topic option if selecting note
                  }}
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="">-- Choose a Note --</option>
                  {notes.map(note => (
                    <option key={note.id} value={note.id}>{note.title}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/60">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Number of Cards</label>
              <select
                value={cardCount}
                onChange={(e) => setCardCount(parseInt(e.target.value) || 5)}
                className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300 cursor-pointer focus:outline-none"
              >
                <option value={3}>3 Cards</option>
                <option value={5}>5 Cards</option>
                <option value={10}>10 Cards</option>
              </select>
            </div>

            {errorAi && (
              <p className="text-[10px] text-rose-300 leading-normal font-medium bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">{errorAi}</p>
            )}

            <button
              type="submit"
              disabled={loadingAi || (!aiTopic && !selectedNoteIdForAi)}
              className="w-full py-3 bg-white hover:bg-slate-100 disabled:bg-slate-900 text-slate-950 disabled:text-slate-500 font-bold text-xs rounded-xl transition uppercase tracking-wider flex items-center justify-center space-x-1.5 active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              {loadingAi ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Generate with Gemini</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Main Study Arena */}
      <div className="lg:col-span-3 space-y-6">
        {activeDeck ? (
          <div className="space-y-6">
            {/* Active Deck Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-display">{activeDeck.name}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{activeDeck.description || 'Custom Study Deck'}</p>
              </div>

              <div className="flex items-center space-x-2 text-[10px] text-slate-600 font-bold uppercase tracking-wider font-mono bg-white border border-slate-200/60 px-3.5 py-1 rounded-full w-fit">
                <span>{activeDeck.cards.length} Total Cards</span>
              </div>
            </div>

            {/* Flip Card Stage */}
            {activeDeck.cards.length > 0 ? (
              <div className="space-y-4">
                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="relative h-64 md:h-80 w-full cursor-pointer perspective active:scale-[0.99] transition-transform"
                >
                  <div className={`relative w-full h-full duration-500 transform-style preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                    {/* Front of Card */}
                    <div className="absolute inset-0 backface-hidden bg-white border border-slate-100/80 shadow-md rounded-3xl p-8 flex flex-col justify-between">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold tracking-wider uppercase text-indigo-700 bg-indigo-50 border border-indigo-100/40 px-3 py-1 rounded-full font-mono">
                          Question
                        </span>
                        <HelpCircle className="w-5 h-5 text-slate-300" />
                      </div>

                      <div className="text-center py-6">
                        <h3 className="text-base md:text-lg font-extrabold text-slate-800 leading-relaxed font-display">
                          {activeDeck.cards[currentCardIdx].question}
                        </h3>
                      </div>

                      <div className="text-center text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                        Click/Tap Card to reveal answer
                      </div>
                    </div>

                    {/* Back of Card */}
                    <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 flex flex-col justify-between rotate-y-180 border border-indigo-800 shadow-xl">
                      <div className="flex justify-between items-center text-indigo-300">
                        <span className="text-[10px] font-bold tracking-wider uppercase bg-indigo-500/20 px-3 py-1 rounded-full border border-indigo-400/20 text-indigo-200 font-mono">
                          Answer Key
                        </span>
                        <Check className="w-5 h-5 text-emerald-400 animate-bounce" />
                      </div>

                      <div className="text-center py-6 overflow-y-auto max-h-40">
                        <p className="text-sm md:text-base text-indigo-100 font-medium whitespace-pre-line leading-relaxed">
                          {activeDeck.cards[currentCardIdx].answer}
                        </p>
                      </div>

                      <div className="text-center text-[11px] text-indigo-300 font-bold uppercase tracking-wider font-mono">
                        Click/Tap Card to return to question
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Nav Controls */}
                <div className="flex items-center justify-between px-2">
                  <button
                    onClick={() => {
                      setCurrentCardIdx(prev => Math.max(0, prev - 1));
                      setIsFlipped(false);
                    }}
                    disabled={currentCardIdx === 0}
                    className="flex items-center space-x-1 px-4 py-2 bg-white hover:bg-slate-50 disabled:opacity-40 border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <span className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider">
                    {currentCardIdx + 1} / {activeDeck.cards.length}
                  </span>

                  <button
                    onClick={() => {
                      setCurrentCardIdx(prev => Math.min(activeDeck.cards.length - 1, prev + 1));
                      setIsFlipped(false);
                    }}
                    disabled={currentCardIdx === activeDeck.cards.length - 1}
                    className="flex items-center space-x-1 px-4 py-2 bg-white hover:bg-slate-50 disabled:opacity-40 border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 transition"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-200 text-center py-12 rounded-3xl text-sm text-slate-400">
                This deck doesn't have any cards yet. Use the "Add Card" panel below or let Gemini auto-generate cards above.
              </div>
            )}

            {/* Add Card Manually Card list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manual Creation Form */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                  Add Card Manually
                </h4>

                <form onSubmit={handleAddManualCard} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Question</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. What is the Big-O time complexity of Binary Search?"
                      value={cardQuestion}
                      onChange={(e) => setCardQuestion(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Answer</label>
                    <textarea
                      required
                      placeholder="e.g. O(log n) because the search space is divided in half at each step."
                      value={cardAnswer}
                      onChange={(e) => setCardAnswer(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition"
                  >
                    Add Card
                  </button>
                </form>
              </div>

              {/* Manage Existing Cards in deck */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                  Manage Deck Cards ({activeDeck.cards.length})
                </h4>

                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {activeDeck.cards.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No cards added yet.</p>
                  ) : (
                    activeDeck.cards.map((c, index) => (
                      <div key={c.id} className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl flex items-start justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-700 truncate">Q: {c.question}</p>
                          <p className="text-slate-500 truncate mt-0.5">A: {c.answer}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteCard(c.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-md shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full w-fit mx-auto">
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 max-w-sm mx-auto">
              <h3 className="font-extrabold text-slate-800 text-base">Select or Create a Deck</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Flashcards are perfect for reinforcing complex concepts. Choose an existing deck from the side list, or use our AI Generator to convert topics and notes into card decks instantly.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
