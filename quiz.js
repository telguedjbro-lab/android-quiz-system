// Default quiz data
const defaultQuizData = [
    {
        question: "What is the primary programming language for Android development?",
        options: ["Java", "Kotlin", "C++", "Python"],
        correct: 1
    },
    {
        question: "Which component is responsible for UI in Android?",
        options: ["Service", "Broadcast Receiver", "Activity", "Content Provider"],
        correct: 2
    },
    {
        question: "What is the name of Android's build system?",
        options: ["Maven", "Gradle", "Ant", "Make"],
        correct: 1
    },
    {
        question: "Which method is called when an Activity is first created?",
        options: ["onStart()", "onResume()", "onCreate()", "onPause()"],
        correct: 2
    },
    {
        question: "What is used to define the UI in Android?",
        options: ["Java code", "XML layout files", "JSON files", "HTML files"],
        correct: 1
    }
];

// Get quiz data from URL parameters
function getQuizFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const quizParam = urlParams.get('quiz');
    
    if (quizParam) {
        try {
            const quizJson = atob(quizParam);
            const quizData = JSON.parse(quizJson);
            
            // Update title and description if provided
            if (quizData.title) {
                document.getElementById('quiz-title').textContent = quizData.title;
            }
            if (quizData.description) {
                document.getElementById('quiz-description').textContent = quizData.description;
            }
            
            return quizData.questions || quizData;
        } catch (error) {
            console.error('Error parsing quiz data:', error);
            return null;
        }
    }
    return null;
}

// DOM elements
const quizContainer = document.getElementById('quiz');
const scorecardContainer = document.getElementById('scorecard');
const questionCountElement = document.getElementById('question-count');
const questionTextElement = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const progressElement = document.getElementById('progress');
const prevButton = document.getElementById('prev-btn');
const nextButton = document.getElementById('next-btn');
const submitButton = document.getElementById('submit-btn');
const scoreElement = document.getElementById('score');
const scoreTextElement = document.getElementById('score-text');
const restartButton = document.getElementById('restart-btn');
const reviewSection = document.getElementById('review-section');
const shareButton = document.getElementById('share-btn');
const createButton = document.getElementById('create-btn');

// Quiz state
let quizData = getQuizFromURL() || defaultQuizData;
let currentQuestion = 0;
let userAnswers = new Array(quizData.length).fill(null);
let score = 0;

// Initialize the quiz
function initQuiz() {
    showQuestion();
    updateProgress();
    
    // Event listeners
    prevButton.addEventListener('click', showPreviousQuestion);
    nextButton.addEventListener('click', showNextQuestion);
    submitButton.addEventListener('click', showScorecard);
    restartButton.addEventListener('click', restartQuiz);
    shareButton.addEventListener('click', shareQuiz);
    createButton.addEventListener('click', () => window.location.href = 'admin.html');
}

// Display the current question
function showQuestion() {
    const question = quizData[currentQuestion];
    
    questionCountElement.textContent = `Question ${currentQuestion + 1} of ${quizData.length}`;
    questionTextElement.textContent = question.question;
    
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.classList.add('option');
        if (userAnswers[currentQuestion] === index) {
            optionElement.classList.add('selected');
        }
        
        optionElement.innerHTML = `
            <input type="radio" id="option-${index}" name="option" value="${index}" 
                ${userAnswers[currentQuestion] === index ? 'checked' : ''}>
            <label for="option-${index}">${option}</label>
        `;
        
        optionElement.addEventListener('click', () => selectOption(index));
        optionsContainer.appendChild(optionElement);
    });
    
    prevButton.style.display = currentQuestion === 0 ? 'none' : 'block';
    nextButton.style.display = currentQuestion === quizData.length - 1 ? 'none' : 'block';
    submitButton.style.display = currentQuestion === quizData.length - 1 ? 'block' : 'none';
}

// Select an option
function selectOption(optionIndex) {
    userAnswers[currentQuestion] = optionIndex;
    showQuestion();
}

// Navigation functions
function showPreviousQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        showQuestion();
        updateProgress();
    }
}

function showNextQuestion() {
    if (currentQuestion < quizData.length - 1) {
        currentQuestion++;
        showQuestion();
        updateProgress();
    }
}

function updateProgress() {
    const progress = ((currentQuestion + 1) / quizData.length) * 100;
    progressElement.style.width = `${progress}%`;
}

// Calculate and display score
function showScorecard() {
    score = 0;
    for (let i = 0; i < quizData.length; i++) {
        if (userAnswers[i] === quizData[i].correct) {
            score++;
        }
    }
    
    const percentage = Math.round((score / quizData.length) * 100);
    scoreElement.textContent = `${percentage}%`;
    
    if (percentage >= 80) {
        scoreTextElement.textContent = "Excellent! You're an Android expert!";
    } else if (percentage >= 60) {
        scoreTextElement.textContent = "Good job! You have solid Android knowledge.";
    } else if (percentage >= 40) {
        scoreTextElement.textContent = "Not bad! Keep learning Android development.";
    } else {
        scoreTextElement.textContent = "Keep studying! You'll improve with practice.";
    }
    
    showReviewSection();
    quizContainer.style.display = 'none';
    scorecardContainer.style.display = 'block';
}

// Show review of answers
function showReviewSection() {
    reviewSection.innerHTML = '<h3>Review Your Answers</h3>';
    
    quizData.forEach((question, index) => {
        const reviewItem = document.createElement('div');
        reviewItem.classList.add('review-item');
        
        const userAnswerIndex = userAnswers[index];
        const isCorrect = userAnswerIndex === question.correct;
        
        reviewItem.innerHTML = `
            <div class="review-question">${index + 1}. ${question.question}</div>
            <div class="review-answer">
                Your answer: <span class="${isCorrect ? 'correct-answer' : 'incorrect-answer'}">${
                    userAnswerIndex !== null ? question.options[userAnswerIndex] : 'Not answered'
                }</span>
            </div>
            ${!isCorrect ? `
                <div class="review-answer">
                    Correct answer: <span class="correct-answer">${question.options[question.correct]}</span>
                </div>
            ` : ''}
        `;
        
        reviewSection.appendChild(reviewItem);
    });
}

// Restart the quiz
function restartQuiz() {
    currentQuestion = 0;
    userAnswers = new Array(quizData.length).fill(null);
    score = 0;
    
    quizContainer.style.display = 'block';
    scorecardContainer.style.display = 'none';
    showQuestion();
    updateProgress();
}

// Share quiz functionality
function shareQuiz() {
    const currentUrl = window.location.href.split('?')[0];
    const quizUrl = `${currentUrl}?quiz=${btoa(JSON.stringify(quizData))}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Android Development Quiz',
            text: 'Check out this Android development quiz!',
            url: quizUrl
        });
    } else {
        navigator.clipboard.writeText(quizUrl).then(() => {
            alert('Quiz URL copied to clipboard!');
        });
    }
}

// Initialize the quiz when the page loads
window.onload = initQuiz;