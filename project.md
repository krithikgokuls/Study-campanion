# Companion.ai: AI Study Productivity Companion

---

## 🔗 Submission Details
* **Project Description Google Doc**: [Insert Your Google Doc Link Here] *(e.g., https://docs.google.com/document/d/...)*
* **Development Application URL**: https://ais-dev-b55pkpgtk7cxzqmumbqjcm-718654813775.asia-southeast1.run.app
* **Shared Application URL**: https://ais-pre-b55pkpgtk7cxzqmumbqjcm-718654813775.asia-southeast1.run.app

---

## 📌 1. Problem Statement Selected
Modern students and researchers struggle with **cognitive fragmentation** and **academic burnout**. 

They typically juggle multiple disconnected tools:
1. **To-Do Lists**: Static, flat, and lack context regarding urgency or study readiness.
2. **Flashcard Decks (Anki/Quizlet)**: Suffer from "cold-start" friction—the high manual effort of writing study prompts prevents consistent active recall.
3. **Pomodoro/Focus Timers**: Operate in silos, failing to capture actual time spent on specific study materials or notes.
4. **Notepads/Canvas Editors**: Host raw transcripts without translating them into active memory aids.

This separation leads to procrastination and disorganized prep. There is an urgent need for a cohesive, **proactive study partner** that intelligently links notes, flashcards, focus rhythms, and task tracking.

---

## 💡 2. Solution Overview
**Companion.ai** is an integrated, glassmorphic productivity dashboard designed to turn raw course material into dynamic, recallable knowledge. By linking all aspects of student life, the app provides a proactive, intelligent ecosystem:

* **Smarter Workloads**: Converts static text documents in the **Notepad** directly into structured **Flashcards** using Gemini.
* **Proactive Interlock**: Links the **Pomodoro Clock** back into the **AI Advisor Dashboard** to show actual session counts and minutes studied today, dynamically computing a "Study Readiness" score.
* **Intelligent Prioritization**: Uses Gemini to rank tasks based on real-world factors like due dates, priority ratings, and cognitive weights, giving students a "Smart AI Sort" roadmap.

---

## 🛠️ 3. Technologies Used
* **Frontend Library**: React 18+ with TypeScript
* **Build System**: Vite (configured for rapid container iteration)
* **Styling**: Tailwind CSS (featuring customized Google Font pairings—"Outfit" for display typography and "JetBrains Mono" for code metrics)
* **Animation Engine**: `motion` (imported from `motion/react` for smooth layout transitions and 3D card flips)
* **Icons**: `lucide-react` (standard icon system)

---

## 🧠 4. Google Technologies Utilized
* **Google Gemini API**: Serving as the central intelligence orchestrator.
* **`@google/genai` TypeScript SDK**: Used for server-side generative routing. 
  * *Smart AI Prioritization*: Uses a structured schema to evaluate a user's pending homework load and output precise weight indexes and customized coaching suggestions.
  * *Flashcard Synthesis*: Parses raw user notepad text or topic parameters and instantly generates high-quality question-and-answer vectors.
  * *Proactive Coaching*: Generates actionable study, break, review, and organizational coaching cards.

---

## ✨ 5. Key Features
* **AI Advisor**: A customized "Bento-style" dashboard displaying daily study sessions, focus times, pending tasks, and real-time mindset advice.
* **Proactive Planner**: Form-driven schedule planner supporting category tags, due dates, estimated work times, and **one-click Gemini prioritization**.
* **AI Flashcard Decks**: 3D perspective flip card player supporting manual decks or Gemini-synthesized recall decks.
* **Pomodoro Focus Loop**: Integrated focal timer with customizable durations, a smooth radial svg progress wheel, auditory toggles, and live milestone stream logging.
* **Interactive Notepad**: Multi-tag course document workspace with a direct **AI Synthesis** bridge.

---

## 📊 6. Workflows & Diagram

### High-Level Architecture Diagram (Mermaid)

```mermaid
graph TD
    User([User]) --> App[App.tsx]
    
    %% Navigation
    App --> Advisor[AI Advisor Dashboard]
    App --> Planner[Task Planner]
    App --> Flashcards[AI Flashcards Decks]
    App --> Pomodoro[Pomodoro Timer]
    App --> Notepad[Interactive Notepad]

    %% Data Interlock Workflows
    Notepad -- "1. Convert Note to Cards" --> GeminiAPI
    Planner -- "2. AI Smart Prioritize" --> GeminiAPI
    Advisor -- "3. Pull Recommendations" --> GeminiAPI

    %% Response Flow
    GeminiAPI -- "Output JSON Decks" --> Flashcards
    GeminiAPI -- "Output Urgency Scores" --> Planner
    GeminiAPI -- "Output Strategic Micro-goals" --> Advisor

    %% Local State Persistence Interlock
    Pomodoro -- "4. Track Focus Time" --> StateManager[Central State React State]
    StateManager --> Advisor
```

### Detailed Functional Workflows

#### 📂 Workflow A: Raw Lecture Note ➔ Interactive Flashcard Review
1. **Drafting**: The student enters the **Notepad** tab and drafts textbook highlights or lecture concepts under tag `#ComputerScience`.
2. **AI Trigger**: They click **"Generate AI Flashcards"**.
3. **Synthesis**: The system calls Gemini with the note's text, instructing it to synthesize a JSON-structured payload containing precise study cards (Questions & Answers).
4. **Actionable Study**: The system automatically instantiates a new deck, switches the tab to **AI Flashcards**, and loads the deck into the 3D 1200px perspective card-flipper.

#### 📅 Workflow B: Homework Overload ➔ Prioritized Roadmap
1. **Creation**: The student lists multiple tasks in the **Planner** tab with varying priorities (Low, Medium, High), due dates, and categories.
2. **Evaluation**: They click **"Smart AI Sort"**.
3. **Execution**: The compiler sends the pending task queue to Gemini. Gemini evaluates the time remaining, priority, and estimated complexity, scoring each item from 0 to 100.
4. **Render**: The planner re-renders, highlighting the highest-risk item with a crimson-accented alert box and custom AI-coached micro-goals.
