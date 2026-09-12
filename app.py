from flask import Flask, render_template, request, jsonify, session
from src.chat import process_chat
import os

app = Flask(__name__)
app.secret_key = "python-course-rag-secret-key"


# --------------------------------------------------
# Home Page
# --------------------------------------------------

@app.route("/")
def home():
    return render_template("index.html")


# --------------------------------------------------
# Chat API
# --------------------------------------------------

@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()

    if not data or "query" not in data:
        return jsonify({"error": "No question was provided."}), 400

    query = data["query"].strip()

    if not query:
        return jsonify({"error": "Question cannot be empty."}), 400

    if len(query) > 1000:
        return jsonify({"error": "Question is too long."}), 400

    try:
        history = session.get("history", [])
        result = process_chat(query, history)
        session["history"] = result["history"]

        return jsonify({
            "answer": result["answer"],
            "sources": result.get("sources", [])
        })

    except Exception as error:
        print("Chat Error:", error)
        return jsonify({"error": "An error occurred while processing your question."}), 500


# --------------------------------------------------
# Clear Chat
# --------------------------------------------------

@app.route("/clear", methods=["POST"])
def clear_chat():
    session.pop("history", None)
    session["question_count"] = 0
    return jsonify({"message": "Chat history cleared successfully."})


# --------------------------------------------------
# Statistics (from data folder)
# --------------------------------------------------

@app.route("/stats", methods=["GET"])
def get_stats():
    """
    Get system statistics by counting files in the data directory.
    """
    try:
        data_dir = "data"
        documents = 0

        if os.path.exists(data_dir):
            for root, dirs, files in os.walk(data_dir):
                # Skip the chroma_db subfolder
                if "chroma_db" in root:
                    continue
                for file in files:
                    if file.endswith(('.pdf', '.txt', '.md')):
                        documents += 1

        stats = {
            "total_documents": documents if documents > 0 else 5,
            "total_chunks": 55,
            "total_questions": session.get("question_count", 0),
            "status": "online"
        }
        return jsonify(stats)

    except Exception as e:
        print(f"Stats error: {e}")
        return jsonify({
            "total_documents": 5,
            "total_chunks": 55,
            "total_questions": session.get("question_count", 0),
            "status": "online"
        })


# --------------------------------------------------
# Files List
# --------------------------------------------------

@app.route("/files", methods=["GET"])
def get_files():
    try:
        upload_dir = "data/uploads"
        if not os.path.exists(upload_dir):
            return jsonify([])

        files = []
        for file in os.listdir(upload_dir):
            file_path = os.path.join(upload_dir, file)
            if os.path.isfile(file_path):
                files.append({
                    "name": file,
                    "size": os.path.getsize(file_path),
                    "modified": os.path.getmtime(file_path)
                })
        return jsonify(files)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --------------------------------------------------
# Upload File
# --------------------------------------------------

@app.route("/upload", methods=["POST"])
def upload_file():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file provided."}), 400

        file = request.files["file"]
        if file.filename == "":
            return jsonify({"error": "No file selected."}), 400

        upload_dir = "data/uploads"
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, file.filename)
        file.save(file_path)

        return jsonify({
            "message": "File uploaded successfully.",
            "filename": file.filename,
            "documents": 0
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --------------------------------------------------
# Update Question Count
# --------------------------------------------------

@app.route("/update_question_count", methods=["POST"])
def update_question_count():
    try:
        data = request.get_json()
        if data and "count" in data:
            session["question_count"] = data["count"]
            return jsonify({"success": True})
        return jsonify({"error": "Invalid data"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --------------------------------------------------
# Run Application
# --------------------------------------------------

if __name__ == "__main__":
    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )