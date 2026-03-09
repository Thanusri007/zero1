# LearnSphere 🧠
### Generative AI–Powered Machine Learning Learning System

A full-stack Flask web application that delivers personalized ML education through text, code, audio, and visual explanations — powered by Google Gemini AI.

---

## Features
- 📖 **Concept Explanations** — Adaptive explanations in 4 learning styles (Conceptual, Visual, Mathematical, Practical)
- 💻 **Code Generation** — AI-generated Python code with explanations and exercises
- 🎨 **Visual Learning** — AI-generated SVG diagrams for ML concepts
- 🎧 **Audio Lessons** — Text-to-speech lesson scripts with browser TTS
- 🧩 **Interactive Quizzes** — Auto-generated MCQ quizzes with feedback
- 💬 **AI Chat Tutor** — Conversational AI tutor for Q&A
- 👤 **Learning Profiles** — Personalized difficulty and style preferences

---

## 🚀 Setup Instructions (VS Code Terminal)

### Step 1: Get your Gemini API Key
1. Go to https://aistudio.google.com/app/apikey
2. Click **Create API Key**
3. Copy the key

### Step 2: Navigate to Project Folder
```bash
cd learnsphere
```

### Step 3: Create a Virtual Environment
```bash
python -m venv venv
```

### Step 4: Activate the Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

### Step 5: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 6: Set Your API Key

Open the `.env` file and replace `your_gemini_api_key_here` with your actual key:
```
GEMINI_API_KEY=AIzaSy...your_actual_key_here
SECRET_KEY=learnsphere-secret-2024
```

Or set it directly in the terminal:

**Windows:**
```bash
set GEMINI_API_KEY=your_key_here
```

**Mac/Linux:**
```bash
export GEMINI_API_KEY=your_key_here
```

### Step 7: Run the Application
```bash
python app.py
```

### Step 8: Open in Browser
Navigate to: **http://127.0.0.1:5000**

---

## 📁 Project Structure
```
learnsphere/
├── app.py                  # Flask backend & API routes
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables (API keys)
├── README.md               # This file
├── templates/
│   └── index.html          # Main HTML template
└── static/
    ├── css/
    │   └── style.css       # Styles
    └── js/
        └── main.js         # Frontend JavaScript
```

---

## 🔧 API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/` | GET | Home page |
| `/explain` | POST | Get concept explanation |
| `/generate_code` | POST | Generate Python code |
| `/generate_visual` | POST | Generate SVG visualization |
| `/audio_script` | POST | Generate audio lesson script |
| `/generate_quiz` | POST | Generate MCQ quiz |
| `/chat` | POST | Chat with AI tutor |
| `/profile` | GET/POST | Get/save user profile |

---

## 🛠 Troubleshooting

**"ModuleNotFoundError"** → Make sure virtual env is activated and `pip install -r requirements.txt` ran successfully.

**"API Error" in app** → Double-check your GEMINI_API_KEY in `.env` file.

**Port already in use** → Change port in `app.py`: `app.run(debug=True, port=5001)`

---

## Technologies Used
- **Backend:** Python, Flask
- **AI:** Google Gemini 1.5 Flash API
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Fonts:** Syne, Space Mono, JetBrains Mono
- **Code Highlighting:** Highlight.js
- **TTS:** Web Speech API (browser native)
