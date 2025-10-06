// Quiz data storage
let quizData = {
    title: "Android Development Quiz",
    description: "Test your knowledge of Android development",
    questions: []
};
let currentQuestionId = 0;

// DOM elements
const quizTitleInput = document.getElementById('quiz-title-input');
const quizDescriptionInput = document.getElementById('quiz-description-input');
const questionTextElement = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const addQuestionButton = document.getElementById('add-question-btn');
const addOptionButton = document.getElementById('add-option-btn');
const resetQuizButton = document.getElementById('reset-quiz-btn');
const questionListElement = document.getElementById('question-list');
const questionCountElement = document.getElementById('question-count');
const generateUrlButton = document.getElementById('generate-url-btn');
const copyUrlButton = document.getElementById('copy-url-btn');
const testQuizButton = document.getElementById('test-quiz-btn');
const quizUrlElement = document.getElementById('quiz-url');
const exportJsonButton = document.getElementById('export-json-btn');
const importJsonButton = document.getElementById('import-json-btn');
const importFileElement = document.getElementById('import-file');

// Initialize admin panel
function initAdminPanel() {
    // Load from localStorage if available
    const savedQuiz = localStorage.getItem('androidQuiz');
    if (savedQuiz) {
        const parsed = JSON.parse(savedQuiz);
        quizData = { ...quizData, ...parsed };
        currentQuestionId = Math.max(...quizData.questions.map(q => q.id), 0) + 1;
    }
    
    // Set form values
    quizTitleInput.value = quizData.title;
    quizDescriptionInput.value = quizData.description;
    
    // Event listeners
    quizTitleInput.addEventListener('input', updateQuizInfo);
    quizDescriptionInput.addEventListener('input', updateQuizInfo);
    addQuestionButton.addEventListener('click', addQuestion);
    addOptionButton.addEventListener('click', addOption);
    resetQuizButton.addEventListener('click', resetQuiz);
    generateUrlButton.addEventListener('click', generateQuizUrl);
    copyUrlButton.addEventListener('click', copyQuizUrl);
    testQuizButton.addEventListener('click', testQuiz);
    exportJsonButton.addEventListener('click', exportQuizAsJson);
    importJsonButton.addEventListener('click', () => importFileElement.click());
    importFileElement.addEventListener('change', importQuizFromJson);
    
    renderQuestionList();
}

// Update quiz title and description
function updateQuizInfo() {
    quizData.title = quizTitleInput.value;
    quizData.description = quizDescriptionInput.value;
    saveToLocalStorage();
}

// Add a new question
function addQuestion() {
    const questionText = questionTextElement.value.trim();
    if (!questionText) {
        alert('Please enter a question');
        return;
    }
    
    const optionInputs = document.querySelectorAll('.option-input');
    const options = [];
    let correctOption = 0;
    
    optionInputs.forEach((input, index) => {
        if (input.value.trim()) {
            options.push(input.value.trim());
        }
        
        if (document.querySelector(`input[name="correct-option"][value="${index}"]`).checked) {
            correctOption = options.length - 1;
        }
    });
    
    if (options.length < 2) {
        alert('Please add at least 2 options');
        return;
    }
    
    quizData.questions.push({
        id: currentQuestionId++,
        question: questionText,
        options: options,
        correct: correctOption
    });
    
    // Clear form
    questionTextElement.value = '';
    optionInputs.forEach(input => input.value = '');
    document.querySelector('input[name="correct-option"][value="0"]').checked = true;
    
    saveToLocalStorage();
    renderQuestionList();
}

// Add option field
function addOption() {
    const optionCount = document.querySelectorAll('.option-row').length;
    if (optionCount >= 6) {
        alert('Maximum 6 options allowed');
        return;
    }
    
    const optionRow = document.createElement('div');
    optionRow.classList.add('option-row');
    optionRow.innerHTML = `
        <input type="text" placeholder="Option ${optionCount + 1}" class="option-input">
        <input type="radio" name="correct-option" value="${optionCount}">
    `;
    
    optionsContainer.appendChild(optionRow);
}

// Render question list
function renderQuestionList() {
    questionListElement.innerHTML = '';
    questionCountElement.textContent = quizData.questions.length;
    
    if (quizData.questions.length === 0) {
        questionListElement.innerHTML = '<p class="empty-state">No questions added yet. Start by adding your first question.</p>';
        return;
    }
    
    quizData.questions.forEach((question, index) => {
        const questionItem = document.createElement('div');
        questionItem.classList.add('question-item');
        questionItem.innerHTML = `
            <h4>Question ${index + 1}</h4>
            <p>${question.question}</p>
            <p><strong>Options:</strong> ${question.options.join(', ')}</p>
            <p><strong>Correct answer:</strong> ${question.options[question.correct]}</p>
            <div class="question-actions">
                <button class="btn btn-secondary btn-small edit-btn" data-id="${question.id}">Edit</button>
                <button class="btn btn-danger btn-small delete-btn" data-id="${question.id}">Delete</button>
            </div>
        `;
        
        questionListElement.appendChild(questionItem);
    });
    
    // Add event listeners
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const questionId = parseInt(e.target.getAttribute('data-id'));
            editQuestion(questionId);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const questionId = parseInt(e.target.getAttribute('data-id'));
            deleteQuestion(questionId);
        });
    });
}

// Edit question
function editQuestion(questionId) {
    const questionIndex = quizData.questions.findIndex(q => q.id === questionId);
    if (questionIndex === -1) return;
    
    const question = quizData.questions[questionIndex];
    
    questionTextElement.value = question.question;
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionRow = document.createElement('div');
        optionRow.classList.add('option-row');
        optionRow.innerHTML = `
            <input type="text" value="${option}" class="option-input">
            <input type="radio" name="correct-option" value="${index}" ${index === question.correct ? 'checked' : ''}>
        `;
        optionsContainer.appendChild(optionRow);
    });
    
    quizData.questions.splice(questionIndex, 1);
    saveToLocalStorage();
    renderQuestionList();
}

// Delete question
function deleteQuestion(questionId) {
    if (confirm('Are you sure you want to delete this question?')) {
        const questionIndex = quizData.questions.findIndex(q => q.id === questionId);
        if (questionIndex !== -1) {
            quizData.questions.splice(questionIndex, 1);
            saveToLocalStorage();
            renderQuestionList();
        }
    }
}

// Reset quiz
function resetQuiz() {
    if (confirm('Are you sure you want to reset the quiz? All questions will be lost.')) {
        quizData.questions = [];
        currentQuestionId = 0;
        saveToLocalStorage();
        renderQuestionList();
        quizUrlElement.value = '';
    }
}

// Generate shareable URL
function generateQuizUrl() {
    if (quizData.questions.length === 0) {
        alert('Please add at least one question to generate a URL');
        return;
    }
    
    const quizJson = JSON.stringify(quizData);
    const quizBase64 = btoa(quizJson);
    const quizUrl = `${window.location.origin}${window.location.pathname.replace('admin.html', 'index.html')}?quiz=${quizBase64}`;
    
    quizUrlElement.value = quizUrl;
}

// Copy URL to clipboard
function copyQuizUrl() {
    if (!quizUrlElement.value) {
        alert('Please generate a URL first');
        return;
    }
    
    quizUrlElement.select();
    document.execCommand('copy');
    alert('URL copied to clipboard!');
}

// Test quiz
function testQuiz() {
    if (!quizUrlElement.value) {
        alert('Please generate a URL first');
        return;
    }
    
    window.open(quizUrlElement.value, '_blank');
}

// Export as JSON
function exportQuizAsJson() {
    if (quizData.questions.length === 0) {
        alert('No questions to export');
        return;
    }
    
    const dataStr = JSON.stringify(quizData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', 'android_quiz.json');
    linkElement.click();
}

// Import from JSON
function importQuizFromJson(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            
            if (!importedData.questions || !Array.isArray(importedData.questions)) {
                throw new Error('Invalid quiz data format');
            }
            
            quizData = importedData;
            currentQuestionId = Math.max(...quizData.questions.map(q => q.id), 0) + 1;
            
            quizTitleInput.value = quizData.title || "Android Development Quiz";
            quizDescriptionInput.value = quizData.description || "Test your knowledge of Android development";
            
            saveToLocalStorage();
            renderQuestionList();
            
            alert('Quiz imported successfully!');
        } catch (error) {
            alert('Error importing quiz: ' + error.message);
        }
    };
    
    reader.readAsText(file);
    event.target.value = '';
}

// Save to localStorage
function saveToLocalStorage() {
    localStorage.setItem('androidQuiz', JSON.stringify(quizData));
}

// Initialize when page loads
window.onload = initAdminPanel;