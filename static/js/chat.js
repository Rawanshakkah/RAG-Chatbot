const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatContainer = document.getElementById("chat-container");
const sendButton = document.getElementById("send-button");
const clearButton = document.getElementById("clear-chat");
const fileInput = document.getElementById("file-input");
const uploadBtn = document.getElementById("upload-btn");
const uploadArea = document.getElementById("upload-area");

let isProcessing = false;
let messageCount = 0;
let uploadedFiles = [];

// --------------------------------------------------
// Tab Switching
// --------------------------------------------------
document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', function () {
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        this.classList.add('active');
        const tabId = this.getAttribute('data-tab');
        document.getElementById(`tab-${tabId}`).classList.add('active');

        if (tabId === 'stats') {
            loadStatistics();
            loadUploadedFiles();
        }
    });
});

// --------------------------------------------------
// Initialize
// --------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {
    loadStatistics();
    loadUploadedFiles();
    userInput.focus();
});

// --------------------------------------------------
// Add Message
// --------------------------------------------------
function addMessage(role, content, sources = []) {
    const message = document.createElement("div");
    message.classList.add("message");

    if (role === "user") {
        message.classList.add("user-message");
    } else {
        message.classList.add("assistant-message");
    }

    const avatar = document.createElement("div");
    avatar.classList.add("message-avatar");
    avatar.innerHTML = role === "user" ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';

    const messageContent = document.createElement("div");
    messageContent.classList.add("message-content");

    const messageName = document.createElement("div");
    messageName.classList.add("message-name");
    messageName.textContent = role === "user" ? "You" : "Python Course Assistant";

    const messageText = document.createElement("div");
    messageText.classList.add("message-text");
    messageText.innerHTML = content.replace(/\n/g, '<br>');

    messageContent.appendChild(messageName);
    messageContent.appendChild(messageText);

    if (role === "assistant" && sources && sources.length > 0) {
        const sourcesContainer = document.createElement("div");
        sourcesContainer.classList.add("sources");

        const sourcesTitle = document.createElement("div");
        sourcesTitle.classList.add("sources-title");
        sourcesTitle.innerHTML = '<i class="fas fa-book"></i> Sources';
        sourcesContainer.appendChild(sourcesTitle);

        sources.forEach((source) => {
            const sourceItem = document.createElement("div");
            sourceItem.classList.add("source-item");

            const sourceIcon = document.createElement("i");
            sourceIcon.className = "fas fa-file-alt";
            sourceItem.appendChild(sourceIcon);

            const sourceText = document.createElement("span");
            sourceText.textContent = `${source.file} — Page ${source.page}`;
            sourceItem.appendChild(sourceText);

            if (source.similarity) {
                const similarity = document.createElement("span");
                similarity.className = "source-similarity";
                similarity.textContent = `${(source.similarity * 100).toFixed(1)}% match`;
                sourceItem.appendChild(similarity);
            }

            sourcesContainer.appendChild(sourceItem);
        });

        messageContent.appendChild(sourcesContainer);
    }

    message.appendChild(avatar);
    message.appendChild(messageContent);
    chatContainer.appendChild(message);

    messageCount++;
    updateMessageCount();
    updateQuestionCount();

    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// --------------------------------------------------
// Loading Message
// --------------------------------------------------
function addLoadingMessage() {
    const message = document.createElement("div");
    message.classList.add("message", "assistant-message", "loading");
    message.id = "loading-message";

    const avatar = document.createElement("div");
    avatar.classList.add("message-avatar");
    avatar.innerHTML = '<i class="fas fa-robot"></i>';

    const messageContent = document.createElement("div");
    messageContent.classList.add("message-content");

    const messageName = document.createElement("div");
    messageName.classList.add("message-name");
    messageName.textContent = "Python Course Assistant";

    const messageText = document.createElement("div");
    messageText.classList.add("message-text");
    messageText.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching the course materials...';

    messageContent.appendChild(messageName);
    messageContent.appendChild(messageText);
    message.appendChild(avatar);
    message.appendChild(messageContent);

    chatContainer.appendChild(message);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeLoadingMessage() {
    const loadingMessage = document.getElementById("loading-message");
    if (loadingMessage) {
        loadingMessage.remove();
    }
}

// --------------------------------------------------
// Message Count
// --------------------------------------------------
function updateMessageCount() {
    const countElement = document.getElementById('message-count');
    if (countElement) {
        countElement.textContent = `${messageCount} messages`;
    }
}

async function updateQuestionCount() {
    try {
        await fetch('/update_question_count', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ count: messageCount })
        });
    } catch (error) {
        console.error('Error updating question count:', error);
    }
}

// --------------------------------------------------
// Statistics
// --------------------------------------------------
async function loadStatistics() {
    try {
        const response = await fetch('/stats');
        if (response.ok) {
            const stats = await response.json();
            document.getElementById('doc-count').textContent = stats.total_documents || 0;
            document.getElementById('chunk-count').textContent = stats.total_chunks || 0;
            document.getElementById('question-count').textContent = stats.total_questions || messageCount;
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// --------------------------------------------------
// Uploaded Files
// --------------------------------------------------
async function loadUploadedFiles() {
    try {
        const response = await fetch('/files');
        if (response.ok) {
            const files = await response.json();
            uploadedFiles = files;
            renderUploadedFiles(files);
        }
    } catch (error) {
        console.error('Error loading files:', error);
    }
}

function renderUploadedFiles(files) {
    const container = document.getElementById('uploaded-files');
    if (!container) return;

    container.innerHTML = '';
    if (files.length === 0) {
        container.innerHTML = '<div style="text-align:center;color:#999;font-size:13px;padding:10px;">No files uploaded yet</div>';
        return;
    }

    files.forEach(file => {
        const item = document.createElement('div');
        item.className = 'uploaded-file-item';
        item.innerHTML = `
            <span class="file-name"><i class="fas fa-file"></i> ${file.name}</span>
            <span class="file-status"><i class="fas fa-check-circle"></i> Processed</span>
        `;
        container.appendChild(item);
    });
}

// --------------------------------------------------
// File Upload
// --------------------------------------------------
async function handleFileUpload(files) {
    const progressBar = document.getElementById('progress-fill');
    const uploadStatus = document.getElementById('upload-status');
    const progressContainer = document.getElementById('upload-progress');

    progressContainer.style.display = 'block';

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);

        try {
            const progress = ((i + 1) / files.length) * 100;
            progressBar.style.width = `${progress}%`;
            uploadStatus.textContent = `Processing ${file.name}...`;

            const response = await fetch('/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                uploadStatus.textContent = `✅ ${file.name} processed (${data.documents} chunks)`;
                addMessage('assistant', `✅ **${file.name}** uploaded successfully!\n\nExtracted ${data.documents} knowledge chunks.`);
            } else {
                uploadStatus.textContent = `❌ Failed to process ${file.name}`;
                addMessage('assistant', `❌ Failed to upload **${file.name}**: ${data.error || 'Unknown error'}`);
            }
        } catch (error) {
            uploadStatus.textContent = `❌ Error uploading ${file.name}`;
            console.error('Upload error:', error);
        }
    }

    setTimeout(() => {
        progressContainer.style.display = 'none';
        progressBar.style.width = '0%';
    }, 3000);

    loadUploadedFiles();
    loadStatistics();
}

// --------------------------------------------------
// Clear Chat
// --------------------------------------------------
async function clearChat() {
    try {
        await fetch("/clear", { method: "POST" });
    } catch (error) {
        console.error("Clear chat error:", error);
    }

    chatContainer.innerHTML = "";
    messageCount = 0;
    updateMessageCount();
    updateQuestionCount();

    addMessage(
        "assistant",
        `<h2>👋 Welcome! | أهلاً وسهلاً!</h2>
        <p>I'm your AI assistant for the Python course. I can help you with:</p>
        <p style="direction: rtl; text-align: right;">أنا مساعدك الذكي لدورة بايثون. يمكنني مساعدتك في:</p>
        <ul>
            <li>📖 Understanding course concepts | فهم مفاهيم الدورة</li>
            <li>💻 Code examples and explanations | أمثلة وشرح للأكواد</li>
            <li>🔍 Finding specific information | إيجاد معلومات محددة</li>
            <li>📚 Navigating course materials | التنقل في مواد الدورة</li>
        </ul>
        <br>
        <p><strong>Get started:</strong> Ask any question or pick one of the suggested questions below.</p>
        <p style="direction: rtl; text-align: right;"><strong>ابدأ الآن:</strong> اسأل أي سؤال أو اختر أحد الأسئلة المقترحة أدناه.</p>`
    );

    userInput.focus();
}

// --------------------------------------------------
// Send Message
// --------------------------------------------------
chatForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (isProcessing) return;

    const query = userInput.value.trim();
    if (!query) return;

    addMessage("user", query);
    userInput.value = "";
    userInput.disabled = true;
    sendButton.disabled = true;
    isProcessing = true;

    addLoadingMessage();

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: query })
        });

        const data = await response.json();
        removeLoadingMessage();

        if (!response.ok) {
            addMessage("assistant", data.error || "Something went wrong. Please try again.");
            return;
        }

        addMessage("assistant", data.answer, data.sources || []);
        loadStatistics();

    } catch (error) {
        removeLoadingMessage();
        addMessage("assistant", "Unable to connect to the server. Please check your connection.");
        console.error("Chat error:", error);
    } finally {
        userInput.disabled = false;
        sendButton.disabled = false;
        isProcessing = false;
        userInput.focus();
    }
});

// --------------------------------------------------
// Clear Chat Button
// --------------------------------------------------
clearButton.addEventListener("click", clearChat);

// --------------------------------------------------
// Upload Button
// --------------------------------------------------
uploadBtn.addEventListener("click", function () {
    fileInput.click();
});

fileInput.addEventListener("change", function () {
    if (this.files.length > 0) {
        handleFileUpload(this.files);
        this.value = '';
    }
});

// --------------------------------------------------
// Drag and Drop
// --------------------------------------------------
uploadArea.addEventListener("dragover", function (event) {
    event.preventDefault();
    this.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", function (event) {
    event.preventDefault();
    this.classList.remove("dragover");
});

uploadArea.addEventListener("drop", function (event) {
    event.preventDefault();
    this.classList.remove("dragover");

    const files = event.dataTransfer.files;
    if (files.length > 0) {
        handleFileUpload(files);
    }
});

// --------------------------------------------------
// Keyboard Shortcuts
// --------------------------------------------------
userInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        chatForm.dispatchEvent(new Event("submit"));
    }
});

// --------------------------------------------------
// Suggested Questions (English + Arabic)
// --------------------------------------------------

// Handle all suggested buttons (both EN and AR)
document.querySelectorAll('.suggested-btn[data-question]').forEach(btn => {
    btn.addEventListener('click', function () {
        const question = this.getAttribute('data-question');
        userInput.value = question;
        userInput.focus();
        chatForm.dispatchEvent(new Event("submit"));
    });
});

// Toggle collapse/expand for each section
document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        const target = this.getAttribute('data-target');
        const container = document.getElementById(`${target}-questions`);
        if (container) {
            container.classList.toggle('collapsed');
            this.classList.toggle('collapsed');
        }
    });
});

// --------------------------------------------------
// Show More - English
// --------------------------------------------------
const showMoreEn = document.getElementById('show-more-en');
if (showMoreEn) {
    showMoreEn.addEventListener('click', function () {
        const extraQuestions = [
            { text: "What is Encapsulation?", q: "What is Encapsulation in Python?" },
            { text: "Getter & Setter", q: "What is the purpose of Getter and Setter methods?" },
            { text: "Abstraction", q: "What is Abstraction and how is it implemented in Python?" },
            { text: "How to read CSV", q: "How do you read a CSV file using Pandas?" },
            { text: "NumPy vs Pandas", q: "What is the difference between NumPy and Pandas?" },
            { text: "Supervised vs Unsupervised", q: "Explain Supervised vs Unsupervised Learning." },
            { text: "train_test_split", q: "What is the purpose of train_test_split?" },
            { text: "Why not fit scaler on test?", q: "Why should we never fit the scaler on test data?" },
            { text: "GraphWin Window", q: "How do you create a GraphWin window?" },
            { text: "Draw Circle", q: "How do you draw a Circle with a specific color in Graphics?" },
            { text: "Rectangle & Polygon", q: "How do you draw a Rectangle and a Polygon in Graphics?" },
            { text: "mainloop() purpose", q: "What is the purpose of mainloop() in Tkinter?" },
            { text: "Event Binding", q: "How do you bind a keyboard event in Tkinter?" },
            { text: "Flask Route", q: "What is a Route in Flask?" },
            { text: "render_template", q: "What is the purpose of render_template in Flask?" },
            { text: "Request/Response Cycle", q: "Explain the request/response cycle in Flask." },
            { text: "break vs continue", q: "Explain the difference between break and continue." },
            { text: "f-strings", q: "How do you use f-strings in Python?" },
            { text: "= vs ==", q: "What is the difference between = and == in Python?" },
            { text: "Instance vs Class Variable", q: "Explain Instance Variables vs Class Variables." }
        ];

        const container = document.getElementById('en-questions');

        extraQuestions.forEach(item => {
            const newBtn = document.createElement('button');
            newBtn.className = 'suggested-btn hidden-question show';
            newBtn.setAttribute('data-question', item.q);
            newBtn.textContent = item.text;
            newBtn.addEventListener('click', function () {
                const question = this.getAttribute('data-question');
                userInput.value = question;
                userInput.focus();
                chatForm.dispatchEvent(new Event("submit"));
            });
            container.insertBefore(newBtn, showMoreEn);
        });

        showMoreEn.style.display = 'none';
    });
}

// --------------------------------------------------
// Show More - Arabic
// --------------------------------------------------
const showMoreAr = document.getElementById('show-more-ar');
if (showMoreAr) {
    showMoreAr.addEventListener('click', function () {
        const extraQuestions = [
            { text: "ما هو التغليف Encapsulation؟", q: "ما هو التغليف Encapsulation في بايثون؟" },
            { text: "Getter و Setter", q: "ما هو الغرض من دوال Getter و Setter؟" },
            { text: "التجريد Abstraction", q: "ما هو التجريد Abstraction وكيف يتم تطبيقه في بايثون؟" },
            { text: "قراءة ملف CSV", q: "كيف تقرأ ملف CSV باستخدام Pandas؟" },
            { text: "NumPy مقابل Pandas", q: "ما الفرق بين NumPy و Pandas؟" },
            { text: "التعلم الموجه وغير الموجه", q: "اشرح الفرق بين التعلم الموجه وغير الموجه." },
            { text: "train_test_split", q: "ما هو الغرض من دالة train_test_split؟" },
            { text: "لماذا لا نعمل fit على بيانات الاختبار؟", q: "لماذا لا يجب عمل fit للـ scaler على بيانات الاختبار؟" },
            { text: "نافذة GraphWin", q: "كيف تنشئ نافذة GraphWin في مكتبة Graphics؟" },
            { text: "رسم دائرة", q: "كيف ترسم دائرة بلون محدد في مكتبة Graphics؟" },
            { text: "المستطيل والمضلع", q: "كيف ترسم مستطيل ومضلع في مكتبة Graphics؟" },
            { text: "وظيفة mainloop()", q: "ما هو الغرض من دالة mainloop() في Tkinter؟" },
            { text: "ربط الأحداث", q: "كيف تربط حدث لوحة المفاتيح في Tkinter؟" },
            { text: "Route في Flask", q: "ما هو الـ Route في Flask؟" },
            { text: "render_template", q: "ما هو الغرض من دالة render_template في Flask؟" },
            { text: "دورة الطلب والاستجابة", q: "اشرح دورة الطلب والاستجابة في Flask." },
            { text: "break مقابل continue", q: "اشرح الفرق بين break و continue في بايثون." },
            { text: "f-strings", q: "كيف تستخدم f-strings في بايثون؟" },
            { text: "= مقابل ==", q: "ما الفرق بين = و == في بايثون؟" },
            { text: "متغيرات Instance و Class", q: "اشرح الفرق بين متغيرات Instance ومتغيرات Class." }
        ];

        const container = document.getElementById('ar-questions');

        extraQuestions.forEach(item => {
            const newBtn = document.createElement('button');
            newBtn.className = 'suggested-btn hidden-question show';
            newBtn.setAttribute('data-question', item.q);
            newBtn.textContent = item.text;
            newBtn.addEventListener('click', function () {
                const question = this.getAttribute('data-question');
                userInput.value = question;
                userInput.focus();
                chatForm.dispatchEvent(new Event("submit"));
            });
            container.insertBefore(newBtn, showMoreAr);
        });

        showMoreAr.style.display = 'none';
    });
}