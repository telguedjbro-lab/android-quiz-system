// Featured quizzes data
const featuredQuizzes = [
    {
        title: "Android Basics",
        description: "Test your fundamental Android knowledge",
        questions: 5,
        difficulty: "Beginner"
    },
    {
        title: "Kotlin Programming",
        description: "Advanced Kotlin concepts for Android",
        questions: 8,
        difficulty: "Intermediate"
    },
    {
        title: "Android Architecture",
        description: "MVVM, Clean Architecture patterns",
        questions: 6,
        difficulty: "Advanced"
    }
];

// Initialize share page
function initSharePage() {
    renderFeaturedQuizzes();
}

// Render featured quizzes
function renderFeaturedQuizzes() {
    const featuredContainer = document.getElementById('featured-quizzes');
    
    featuredQuizzes.forEach(quiz => {
        const quizCard = document.createElement('div');
        quizCard.classList.add('quiz-card');
        quizCard.innerHTML = `
            <h3>${quiz.title}</h3>
            <p>${quiz.description}</p>
            <div style="margin: 15px 0;">
                <span style="background: #e3f2fd; padding: 5px 10px; border-radius: 15px; font-size: 12px;">
                    ${quiz.questions} questions
                </span>
                <span style="background: #fff3e0; padding: 5px 10px; border-radius: 15px; font-size: 12px; margin-left: 5px;">
                    ${quiz.difficulty}
                </span>
            </div>
            <a href="admin.html" class="btn btn-primary btn-small">Create Similar</a>
        `;
        
        featuredContainer.appendChild(quizCard);
    });
}

// Initialize when page loads
window.onload = initSharePage;