from flask import Flask, render_template, request, jsonify, session
import google.generativeai as genai
import os
import json
import base64
import re
from datetime import datetime

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "learnsphere-secret-key-2024")

# Configure Gemini API
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "YOUR_GEMINI_API_KEY_HERE")
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-1.5-flash")

# ML Topics available
ML_TOPICS = [
    "Linear Regression", "Logistic Regression", "Decision Trees",
    "Random Forest", "Neural Networks", "CNNs", "RNNs / LSTMs",
    "K-Means Clustering", "SVM", "Gradient Boosting",
    "Natural Language Processing", "Reinforcement Learning",
    "Dimensionality Reduction (PCA)", "Transformers & Attention",
    "Regularization (L1/L2)", "Backpropagation",
    "Bias-Variance Tradeoff", "Cross Validation",
    "Feature Engineering", "Transfer Learning"
]

LEARNING_STYLES = {
    "visual": "Use diagrams described in ASCII/text, charts, tables, and visual metaphors",
    "conceptual": "Use clear analogies, real-world examples, and intuitive explanations",
    "mathematical": "Use formulas, equations, proofs, and mathematical notation",
    "practical": "Focus on code examples, implementation, and hands-on exercises"
}

@app.route("/")
def index():
    if "learning_profile" not in session:
        session["learning_profile"] = {
            "style": "conceptual",
            "level": "beginner",
            "topics_viewed": [],
            "quiz_scores": {}
        }
    return render_template("index.html", topics=ML_TOPICS, styles=list(LEARNING_STYLES.keys()))

@app.route("/explain", methods=["POST"])
def explain():
    data = request.json
    topic = data.get("topic", "")
    style = data.get("style", "conceptual")
    level = data.get("level", "beginner")

    profile = session.get("learning_profile", {})
    if topic not in profile.get("topics_viewed", []):
        profile.setdefault("topics_viewed", []).append(topic)
        session["learning_profile"] = profile

    style_instruction = LEARNING_STYLES.get(style, LEARNING_STYLES["conceptual"])

    prompt = f"""You are LearnSphere, an expert ML educator. Explain "{topic}" for a {level} learner.

Learning style instruction: {style_instruction}

Structure your response as JSON with these fields:
{{
  "title": "Topic title",
  "summary": "One-sentence summary",
  "explanation": "Main explanation (3-4 paragraphs, rich and detailed)",
  "key_concepts": ["concept1", "concept2", "concept3", "concept4", "concept5"],
  "analogy": "A real-world analogy to understand this concept",
  "ascii_diagram": "An ASCII diagram or visual representation if helpful (or empty string)",
  "use_cases": ["use case 1", "use case 2", "use case 3"],
  "common_mistakes": ["mistake 1", "mistake 2"],
  "next_topics": ["related topic 1", "related topic 2", "related topic 3"]
}}

Return ONLY valid JSON, no markdown backticks."""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        text = re.sub(r'^```json\s*', '', text)
        text = re.sub(r'\s*```$', '', text)
        result = json.loads(text)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route("/generate_code", methods=["POST"])
def generate_code():
    data = request.json
    topic = data.get("topic", "")
    level = data.get("level", "beginner")
    task = data.get("task", "basic implementation")

    prompt = f"""You are LearnSphere code generator. Generate Python code for "{topic}" - task: {task}, level: {level}.

Return JSON:
{{
  "title": "Code title",
  "description": "What this code does",
  "code": "Complete Python code with comments",
  "explanation": "Step by step explanation of the code",
  "libraries": ["lib1", "lib2"],
  "output_description": "What output to expect",
  "exercises": ["exercise 1", "exercise 2"]
}}

Return ONLY valid JSON, no markdown backticks."""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        text = re.sub(r'^```json\s*', '', text)
        text = re.sub(r'\s*```$', '', text)
        result = json.loads(text)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route("/generate_quiz", methods=["POST"])
def generate_quiz():
    data = request.json
    topic = data.get("topic", "")
    level = data.get("level", "beginner")

    prompt = f"""Create a 5-question quiz on "{topic}" for {level} level.

Return JSON:
{{
  "topic": "{topic}",
  "questions": [
    {{
      "id": 1,
      "question": "Question text",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correct": 0,
      "explanation": "Why this answer is correct"
    }}
  ]
}}

Return ONLY valid JSON, no markdown backticks."""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        text = re.sub(r'^```json\s*', '', text)
        text = re.sub(r'\s*```$', '', text)
        result = json.loads(text)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route("/generate_visual", methods=["POST"])
def generate_visual():
    data = request.json
    topic = data.get("topic", "")

    prompt = f"""Create a detailed SVG visualization for the ML concept: "{topic}".

Return JSON:
{{
  "title": "Visualization title",
  "svg": "Complete SVG code (400x300, colorful, educational)",
  "description": "What the visualization shows",
  "annotations": ["annotation 1", "annotation 2", "annotation 3"]
}}

The SVG should:
- Use colors: #6366f1 (primary), #22d3ee (accent), #f59e0b (highlight), #10b981 (success)
- Have a dark background (#0f172a or #1e293b)
- Include labels, arrows, and clear visual elements
- Be educational and clearly represent the concept

Return ONLY valid JSON, no markdown backticks."""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        text = re.sub(r'^```json\s*', '', text)
        text = re.sub(r'\s*```$', '', text)
        result = json.loads(text)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route("/audio_script", methods=["POST"])
def audio_script():
    data = request.json
    topic = data.get("topic", "")
    level = data.get("level", "beginner")

    prompt = f"""Create an engaging audio lesson script for "{topic}" at {level} level.

Return JSON:
{{
  "title": "Lesson title",
  "duration": "Estimated duration (e.g. 5 minutes)",
  "script": "Full lesson script as if spoken by a friendly teacher (500-700 words)",
  "key_takeaways": ["takeaway 1", "takeaway 2", "takeaway 3"],
  "pause_points": ["Point where listener should pause and reflect 1", "pause point 2"]
}}

Return ONLY valid JSON, no markdown backticks."""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        text = re.sub(r'^```json\s*', '', text)
        text = re.sub(r'\s*```$', '', text)
        result = json.loads(text)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    message = data.get("message", "")
    history = data.get("history", [])
    topic = data.get("topic", "Machine Learning")

    system_context = f"""You are LearnSphere AI, a friendly and expert ML tutor currently teaching about {topic}.
Answer questions clearly, use examples, and encourage the learner.
Keep responses concise but informative (2-4 paragraphs max)."""

    messages = [{"role": "user", "parts": [system_context + "\n\nUser: " + message]}]

    try:
        response = model.generate_content(messages)
        return jsonify({"success": True, "response": response.text})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route("/profile", methods=["GET", "POST"])
def profile():
    if request.method == "POST":
        data = request.json
        profile = session.get("learning_profile", {})
        profile.update({
            "style": data.get("style", profile.get("style", "conceptual")),
            "level": data.get("level", profile.get("level", "beginner")),
            "name": data.get("name", profile.get("name", "Learner"))
        })
        session["learning_profile"] = profile
        return jsonify({"success": True, "profile": profile})
    return jsonify(session.get("learning_profile", {}))

@app.route("/save_quiz_score", methods=["POST"])
def save_quiz_score():
    data = request.json
    topic = data.get("topic", "")
    score = data.get("score", 0)
    profile = session.get("learning_profile", {})
    profile.setdefault("quiz_scores", {})[topic] = score
    session["learning_profile"] = profile
    return jsonify({"success": True})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
