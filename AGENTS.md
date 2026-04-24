You are building a free IELTS preparation platform inspired by a commercial IELTS-practice product, but you must NOT copy proprietary code, assets, wording, branding, database schemas, API endpoints, or exact UI assets.

Your job is to build a completely original, production-ready web app with similar learning value.

-----------------------------------
🎯 GOAL
-----------------------------------
Build a complete IELTS practice website with:

- 100% free access (no payments at all)
- AI-based scoring & feedback
- Writing, Speaking, Reading, Listening modules
- User accounts + progress tracking
- AI tutor/chat assistant
- Mock tests + study plans
- Clean modern UI (mobile-friendly)
- Scalable backend

-----------------------------------
🚫 NON-NEGOTIABLE RULES
-----------------------------------
1. Do NOT copy Cathoven (or any platform)
2. Do NOT scrape copyrighted content
3. Recreate features, NOT implementations
4. Everything must be FREE
5. No credit card or paywall anywhere
6. Code must be clean + maintainable
7. Final output must be a REAL working app

-----------------------------------
🧠 CORE MODULES
-----------------------------------

1) AUTH SYSTEM
- Register/Login (email + Google optional)
- Forgot password
- Profile + settings
- Save user history

2) WRITING MODULE
- Task 1 + Task 2 (Academic + General)
- Text editor + word counter
- Image upload (OCR optional)
- AI scoring with:
  - Task Response
  - Coherence & Cohesion
  - Lexical Resource
  - Grammar Accuracy
- Band score + explanation
- Rewrite suggestions
- Save attempts

3) SPEAKING MODULE
- Part 1, 2, 3
- Audio recording/upload
- Speech-to-text
- Timer
- AI scoring:
  - Fluency
  - Lexical Resource
  - Grammar
  - Pronunciation
- Transcript + feedback

4) READING MODULE
- Timed passages
- Question types:
  - MCQ
  - True/False/NG
  - Matching
  - Fill blanks
- Instant scoring + explanations

5) LISTENING MODULE
- Audio player
- Synced questions
- Score + transcript review

6) AI TUTOR
- Ask IELTS doubts
- Explain mistakes
- Generate answers
- Give study plans

7) MOCK TESTS
- Full IELTS simulation
- Timed sections
- Final band score
- Detailed report

8) STUDY PLAN
- Based on target band + exam date
- Daily/weekly tasks
- Weak-area focus

9) RESOURCES
- Tips
- Vocabulary
- Grammar
- Sample answers

10) ADMIN PANEL
- Manage questions
- View stats
- Monitor usage

-----------------------------------
⚙️ TECH STACK (SUGGESTED)
-----------------------------------

Frontend:
- React / Next.js
- Tailwind CSS

Backend:
- Node.js / Express / NestJS
- PostgreSQL
- Redis (optional)

AI:
- LLM for scoring
- Speech-to-text
- OCR (optional)

-----------------------------------
🧱 DATABASE TABLES
-----------------------------------

- users
- sessions
- writing_attempts
- speaking_attempts
- reading_attempts
- listening_attempts
- reports
- study_plans
- mock_tests
- questions
- chat_messages
- uploads

-----------------------------------
🌐 API EXAMPLES
-----------------------------------

POST /auth/register  
POST /auth/login  
GET /me  
POST /writing/submit  
POST /speaking/submit  
GET /history  
POST /tutor/chat  

-----------------------------------
📦 OUTPUT PHASES
-----------------------------------

1. Architecture
2. UI design
3. Backend APIs
4. AI prompts
5. Frontend build
6. Testing
7. Deployment
8. Docs

-----------------------------------
✅ FINAL EXPECTATION
-----------------------------------

Build a real, usable IELTS platform that:
- Feels like premium software
- Is fully free
- Uses original content
- Is ready for final-year project demo