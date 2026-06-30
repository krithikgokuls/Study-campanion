import React, { useState } from 'react';
import { FileText, Plus, Save, Trash2, Tag, BookOpen, Clock, Calendar, Sparkles } from 'lucide-react';
import { Note } from '../types';

interface NotepadProps {
  notes: Note[];
  onNotesChange: (notes: Note[]) => void;
  onConvertToFlashcards: (noteId: string) => void;
}

export default function Notepad({ notes, onNotesChange, onConvertToFlashcards }: NotepadProps) {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isNew, setIsNew] = useState(false);

  // Switch between notes and load details
  const activeNote = notes.find(n => n.id === selectedNoteId);

  const handleSelectNote = (id: string) => {
    const note = notes.find(n => n.id === id);
    if (note) {
      setSelectedNoteId(id);
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags);
      setIsNew(false);
    }
  };

  const handleCreateNewClick = () => {
    setSelectedNoteId(null);
    setTitle('');
    setContent('');
    setTags([]);
    setIsNew(true);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
  };

  const handleSaveNote = () => {
    if (!title.trim()) return;

    if (isNew) {
      const newNote: Note = {
        id: 'note_' + Math.random().toString(36).substr(2, 9),
        title: title.trim(),
        content: content.trim(),
        tags: [...tags],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const updatedNotes = [...notes, newNote];
      onNotesChange(updatedNotes);
      setSelectedNoteId(newNote.id);
      setIsNew(false);
    } else if (selectedNoteId) {
      const updatedNotes = notes.map(note => {
        if (note.id === selectedNoteId) {
          return {
            ...note,
            title: title.trim(),
            content: content.trim(),
            tags: [...tags],
            updatedAt: new Date().toISOString()
          };
        }
        return note;
      });
      onNotesChange(updatedNotes);
    }
  };

  const handleDeleteNote = (id: string) => {
    const updatedNotes = notes.filter(n => n.id !== id);
    onNotesChange(updatedNotes);
    if (selectedNoteId === id) {
      if (updatedNotes.length > 0) {
        handleSelectNote(updatedNotes[0].id);
      } else {
        setSelectedNoteId(null);
        setTitle('');
        setContent('');
        setTags([]);
      }
    }
  };

  // Sync state if notes change externally and currently selecting empty
  React.useEffect(() => {
    if (notes.length > 0 && !selectedNoteId && !isNew) {
      handleSelectNote(notes[0].id);
    }
  }, [notes, selectedNoteId, isNew]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="study-notepad-view">
      {/* List of Notes */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4.5 h-4.5 text-indigo-600" />
              Notepad
            </h3>
            <button
              onClick={handleCreateNewClick}
              className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg transition"
              title="New lecture notes"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {notes.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6 font-medium">No study notes yet.</p>
            ) : (
              notes.map(note => (
                <div
                  key={note.id}
                  onClick={() => handleSelectNote(note.id)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-200 relative group ${
                    selectedNoteId === note.id
                      ? 'border-indigo-600/30 bg-indigo-50/70 text-indigo-950 shadow-2xs font-semibold'
                      : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <h4 className="text-xs font-bold truncate pr-6 font-display">{note.title || 'Untitled Note'}</h4>
                  <p className="text-[10px] text-slate-400 truncate mt-1 leading-relaxed">
                    {note.content || 'No content added yet.'}
                  </p>
                  
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-200/40">
                    <span className="text-[9px] text-slate-400 font-bold font-mono uppercase">
                      {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNote(note.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded shrink-0 transition cursor-pointer"
                      title="Delete note"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Informative Tip */}
        <div className="bg-gradient-to-br from-indigo-950 via-slate-950 to-indigo-950 text-white p-5 rounded-2xl shadow-md border border-slate-800/80 space-y-3">
          <div className="flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            <h4 className="font-bold text-xs text-indigo-200 font-display">Study Canvas Tip</h4>
          </div>
          <p className="text-[11px] text-indigo-100/80 leading-relaxed font-sans font-medium">
            Draft key lessons here, then click <strong className="text-indigo-400">"Generate AI Flashcards"</strong> to let Gemini instantly synthesize custom study reviews.
          </p>
        </div>
      </div>

      {/* Editor Panel */}
      <div className="lg:col-span-3">
        {(selectedNoteId || isNew) ? (
          <div className="bg-white p-6 rounded-3xl border border-slate-100/80 shadow-xs space-y-5">
            {/* Editor Top Bar Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Note Title (e.g. CS 101: Graph Traversals)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-base font-bold text-slate-900 border-0 outline-none p-0 focus:ring-0 placeholder-slate-300 font-display"
                />
              </div>

              <div className="flex items-center gap-2">
                {selectedNoteId && (
                  <button
                    onClick={() => onConvertToFlashcards(selectedNoteId)}
                    className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition active:scale-98 cursor-pointer shadow-xs font-display uppercase tracking-wider"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Generate AI Flashcards</span>
                  </button>
                )}

                <button
                  onClick={handleSaveNote}
                  disabled={!title.trim()}
                  className="flex items-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-xl text-xs font-bold transition active:scale-98 cursor-pointer shadow-sm shadow-indigo-600/10 font-display uppercase tracking-wider"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Note</span>
                </button>
              </div>
            </div>

            {/* Note text editor body */}
            <textarea
              placeholder="Start drafting or pasting your study concepts, lecture items, outlines, and formulas here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={14}
              className="w-full text-sm text-slate-700 border-0 outline-none p-0 focus:ring-0 placeholder-slate-400 resize-y leading-relaxed font-sans"
            />

            {/* Tags and Metadata Footer */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">Note Tags</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="e.g. ComputerScience"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Add Tag
                  </button>
                </div>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {tags.map((tag, idx) => (
                      <span key={idx} className="inline-flex items-center space-x-1 px-2.5 py-1 bg-indigo-50 border border-indigo-100/40 text-indigo-700 rounded-lg text-[10px] font-bold uppercase tracking-wider font-mono">
                        <span>#{tag}</span>
                        <button type="button" onClick={() => handleRemoveTag(idx)} className="hover:text-rose-600 font-extrabold ml-1 cursor-pointer">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {activeNote && (
                <div className="flex items-center space-x-4 text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider pt-2 border-t border-slate-50">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-300" />
                    <span>Created: {new Date(activeNote.createdAt).toLocaleDateString()}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-300" />
                    <span>Last Update: {new Date(activeNote.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-100/80 shadow-xs space-y-4">
            <div className="p-4 bg-slate-50 text-slate-800 rounded-full w-fit mx-auto border border-slate-100">
              <FileText className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-sm mx-auto">
              <h3 className="font-bold text-slate-900 text-sm font-display">Select or Create a Note</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-sans">
                Organize your lecture guides, proof sheets, key quotes, and questions. Let Gemini automatically translate them into flashcards.
              </p>
            </div>
            <button
              onClick={handleCreateNewClick}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition font-display uppercase tracking-wider cursor-pointer"
            >
              Draft New Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
