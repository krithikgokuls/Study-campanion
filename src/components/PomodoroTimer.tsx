import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Award, Flame, CheckCircle, Clock, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { PomodoroSession } from '../types';

interface PomodoroTimerProps {
  sessions: PomodoroSession[];
  onAddSession: (session: PomodoroSession) => void;
}

export default function PomodoroTimer({ sessions, onAddSession }: PomodoroTimerProps) {
  // Config
  const [timerType, setTimerType] = useState<'focus' | 'short_break' | 'long_break'>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Custom durations (minutes)
  const [focusDuration, setFocusDuration] = useState(25);
  const [shortBreakDuration, setShortBreakDuration] = useState(5);
  const [longBreakDuration, setLongBreakDuration] = useState(15);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize/Reset timer when type or durations change
  useEffect(() => {
    resetTimer();
  }, [timerType, focusDuration, shortBreakDuration, longBreakDuration]);

  // Audio Beep
  const playAlert = () => {
    if (isMuted) return;
    try {
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(587.33, context.currentTime); // D5 note
      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      gainNode.gain.setValueAtTime(0.3, context.currentTime);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.3);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  };

  // Timer Tick Logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsActive(false);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const resetTimer = () => {
    setIsActive(false);
    if (timerType === 'focus') {
      setTimeLeft(focusDuration * 60);
    } else if (timerType === 'short_break') {
      setTimeLeft(shortBreakDuration * 60);
    } else {
      setTimeLeft(longBreakDuration * 60);
    }
  };

  const handleTimerComplete = () => {
    playAlert();

    // Log the completed focus/break session
    let loggedMinutes = 25;
    if (timerType === 'focus') loggedMinutes = focusDuration;
    if (timerType === 'short_break') loggedMinutes = shortBreakDuration;
    if (timerType === 'long_break') loggedMinutes = longBreakDuration;

    const newSession: PomodoroSession = {
      id: 'session_' + Math.random().toString(36).substr(2, 9),
      type: timerType,
      duration: loggedMinutes,
      timestamp: new Date().toISOString()
    };

    onAddSession(newSession);

    // Auto-switch modes for convenience
    if (timerType === 'focus') {
      // Suggest a break
      setTimerType('short_break');
    } else {
      // Back to focus
      setTimerType('focus');
    }
  };

  // Format MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Circular progress math
  const getDurationSeconds = () => {
    if (timerType === 'focus') return focusDuration * 60;
    if (timerType === 'short_break') return shortBreakDuration * 60;
    return longBreakDuration * 60;
  };

  const progressPercentage = ((getDurationSeconds() - timeLeft) / getDurationSeconds()) * 100;
  const strokeDashoffset = 283 - (283 * progressPercentage) / 100;

  // Filter today's logged study sessions
  const todaySessions = sessions.filter(s => {
    const sDate = new Date(s.timestamp).toDateString();
    const today = new Date().toDateString();
    return sDate === today;
  });

  const totalFocusMinsToday = todaySessions
    .filter(s => s.type === 'focus')
    .reduce((acc, curr) => acc + curr.duration, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="pomodoro-timer-view">
      {/* Timer Display Frame */}
      <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-3xl border border-slate-100/80 shadow-xs flex flex-col items-center justify-center space-y-6">
        {/* Toggle Mode Pills */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/50 w-full max-w-sm">
          <button
            onClick={() => setTimerType('focus')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              timerType === 'focus'
                ? 'bg-slate-900 text-white shadow-xs font-display'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            🔥 Focus
          </button>
          <button
            onClick={() => setTimerType('short_break')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              timerType === 'short_break'
                ? 'bg-emerald-600 text-white shadow-xs font-display'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            ☕ Break
          </button>
          <button
            onClick={() => setTimerType('long_break')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              timerType === 'long_break'
                ? 'bg-blue-600 text-white shadow-xs font-display'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            🌴 Rest
          </button>
        </div>

        {/* Big Radial Timer */}
        <div className="relative flex items-center justify-center py-4">
          {/* Subtle outer ambient shadow ring */}
          <div className="absolute w-60 h-60 md:w-66 md:h-66 rounded-full bg-slate-50 border border-slate-100 shadow-inner -z-10"></div>
          
          <svg className="w-64 h-64 md:w-72 md:h-72 transform -rotate-90">
            {/* Background track */}
            <circle
              cx="128"
              cy="128"
              r="110"
              className="stroke-slate-100/80"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Color progress ring with shadow */}
            <circle
              cx="128"
              cy="128"
              r="110"
              className={`transition-all duration-300 ${
                timerType === 'focus' ? 'stroke-slate-900' : timerType === 'short_break' ? 'stroke-emerald-500' : 'stroke-blue-500'
              }`}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray="691"
              strokeDashoffset={691 - (691 * progressPercentage) / 100}
              strokeLinecap="round"
            />
          </svg>

          {/* Time text centered inside radial circle */}
          <div className="absolute flex flex-col items-center justify-center text-center">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter font-mono">
              {formatTime(timeLeft)}
            </h2>
            <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mt-1 font-mono">
              {timerType === 'focus' ? 'Deep Focus' : timerType === 'short_break' ? 'Rest Cycle' : 'Decompress'}
            </p>
          </div>
        </div>

        {/* Control Buttons Row */}
        <div className="flex items-center space-x-4 pt-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-3 border border-slate-200/60 rounded-2xl hover:bg-slate-50 transition text-slate-500 cursor-pointer"
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5 text-slate-800" />}
          </button>

          <button
            onClick={() => setIsActive(!isActive)}
            className={`px-8 py-3.5 rounded-2xl text-white font-bold shadow-md text-xs uppercase tracking-wider transition-all active:scale-[0.98] flex items-center space-x-2 cursor-pointer ${
              timerType === 'focus' ? 'bg-slate-900 hover:bg-slate-800 shadow-slate-950/10' :
              timerType === 'short_break' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/10' :
              'bg-blue-600 hover:bg-blue-700 shadow-blue-600/10'
            }`}
          >
            {isActive ? (
              <>
                <Pause className="w-4 h-4 fill-white" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Start Session</span>
              </>
            )}
          </button>

          <button
            onClick={resetTimer}
            className="p-3 border border-slate-200/60 rounded-2xl hover:bg-slate-50 transition text-slate-500 cursor-pointer"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Configuration & Session Logs */}
      <div className="space-y-6">
        {/* Custom Durations panel */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <Clock className="w-4 h-4 text-indigo-600" />
            Set Timer Durations
          </h3>

          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                <span>🎯 Focus Target</span>
                <span className="text-slate-900 font-mono">{focusDuration} Mins</span>
              </div>
              <input
                type="range"
                min="5"
                max="90"
                step="5"
                value={focusDuration}
                onChange={(e) => setFocusDuration(parseInt(e.target.value))}
                className="w-full accent-slate-900 h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                <span>☕ Short Break</span>
                <span className="text-emerald-600 font-mono">{shortBreakDuration} Mins</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={shortBreakDuration}
                onChange={(e) => setShortBreakDuration(parseInt(e.target.value))}
                className="w-full accent-emerald-500 h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                <span>🌴 Long Break</span>
                <span className="text-blue-600 font-mono">{longBreakDuration} Mins</span>
              </div>
              <input
                type="range"
                min="5"
                max="45"
                step="5"
                value={longBreakDuration}
                onChange={(e) => setLongBreakDuration(parseInt(e.target.value))}
                className="w-full accent-blue-500 h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Logs Panel */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <Award className="w-4 h-4 text-indigo-600" />
              Focus Streaks
            </h3>
            <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider font-mono bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
              +{totalFocusMinsToday} Mins Today
            </span>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {sessions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 italic">
                No sessions completed yet. Initiate deep focus to start recording milestones!
              </div>
            ) : (
              [...sessions].reverse().map((session) => (
                <div
                  key={session.id}
                  className="p-3 bg-slate-50/50 border border-slate-100/80 rounded-xl flex items-center justify-between text-xs hover:border-slate-200 transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
                    {session.type === 'focus' ? (
                      <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                    )}
                    <div>
                      <p className="font-bold text-slate-800 capitalize font-display">{session.type === 'focus' ? 'Deep Focus' : 'Break cycle'}</p>
                      <p className="text-[10px] text-slate-400 font-mono font-medium">{new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-600 font-mono">
                    {session.duration} mins
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
