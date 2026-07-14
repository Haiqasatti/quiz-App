// ==========================================
// 1. Quiz Data
// ==========================================
const quizData = [
    {
        id: 1,
        question: "Which keyword introduced in ES6 is used to declare a block-scoped variable?",
        options: ["var", "let", "const", "string"],
        correctAnswer: "let",
        category: "JavaScript",
        difficulty: "easy"
    },
    {
        id: 2,
        question: "What does DOM stand for?",
        options: [
            "Document Object Model",
            "Data Object Model",
            "Document Orientation Model",
            "Digital Ordinance Model"
        ],
        correctAnswer: "Document Object Model",
        category: "Web Development",
        difficulty: "easy"
    },
    {
        id: 3,
        question: "What is the capital of France?",
        options: ["Paris", "London", "Rome", "Berlin"],
        correctAnswer: "Paris",
        category: "Geography",
        difficulty: "easy"
    },
    {
        id: 4,
        question: "Which planet is known as the Red Planet?",
        options: ["Earth", "Mars", "Jupiter", "Venus"],
        correctAnswer: "Mars",
        category: "Science",
        difficulty: "easy"
    },
    {
        id: 5,
        question: "Which data structure follows the FIFO (First In First Out) order?",
        options: ["Stack", "Queue", "Tree", "Graph"],
        correctAnswer: "Queue",
        category: "Computer Science",
        difficulty: "medium"
    },
    {
        id: 6,
        question: "What is the time complexity of binary search?",
        options: ["O(n)", "O(log n)", "O(n^2)", "O(1)"],
        correctAnswer: "O(log n)",
        category: "Computer Science",
        difficulty: "medium"
    },
    {
        id: 7,
        question: "Who wrote the play 'Romeo and Juliet'?",
        options: ["Charles Dickens", "William Shakespeare", "Mark Twain", "Jane Austen"],
        correctAnswer: "William Shakespeare",
        category: "Literature",
        difficulty: "easy"
    },
    {
        id: 8,
        question: "Which HTML tag is used to create a hyperlink?",
        options: ["<link>", "<a>", "<href>", "<hyperlink>"],
        correctAnswer: "<a>",
        category: "Web Development",
        difficulty: "easy"
    },
    {
        id: 9,
        question: "What is the chemical symbol for Gold?",
        options: ["Au", "Ag", "Gd", "Go"],
        correctAnswer: "Au",
        category: "Science",
        difficulty: "medium"
    },
    {
        id: 10,
        question: "Which company originally developed the JavaScript language?",
        options: ["Microsoft", "Netscape", "Google", "Apple"],
        correctAnswer: "Netscape",
        category: "Web Development",
        difficulty: "hard"
    }
];

// ==========================================
// 2. DOM Elements
// ==========================================

// Screens
const welcomeScreen = document.getElementById("welcome-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const loadingIndicator = document.getElementById("loading-indicator");

// Welcome screen elements
const startQuizBtn = document.getElementById("start-quiz-btn");
const totalQuestionsValue = document.getElementById("total-questions-value");
const timePerQuestionValue = document.getElementById("time-per-question-value");

// Quiz header elements
const questionCounterEl = document.getElementById("question-counter");
const categoryNameEl = document.getElementById("category-name");
const difficultyBadgeEl = document.getElementById("difficulty-badge");
const timerEl = document.getElementById("timer");

// Progress and question elements
const progressBarEl = document.getElementById("progress-bar");
const questionTextEl = document.getElementById("question-text");

// Answer buttons (btn-0, btn-1, btn-2, btn-3)
const answerButtons = [
    document.getElementById("btn-0"),
    document.getElementById("btn-1"),
    document.getElementById("btn-2"),
    document.getElementById("btn-3")
];

// Quiz control buttons
const previousBtn = document.getElementById("previous-btn");
const nextBtn = document.getElementById("next-btn");
const finishBtn = document.getElementById("finish-btn");

// Live score panel elements
const currentScoreEl = document.getElementById("current-score");
const correctCountEl = document.getElementById("correct-count");
const wrongCountEl = document.getElementById("wrong-count");
const remainingQuestionsEl = document.getElementById("remaining-questions");

// Result screen elements
const performanceMessageEl = document.getElementById("performance-message");
const finalScoreEl = document.getElementById("final-score");
const percentageScoreEl = document.getElementById("percentage-score");
const correctCountFinalEl = document.getElementById("correct-count-final");
const wrongCountFinalEl = document.getElementById("wrong-count-final");
const totalQuestionsFinalEl = document.getElementById("total-questions-final");
const highestScoreEl = document.getElementById("highest-score");
const restartBtn = document.getElementById("restart-btn");
const reviewContainer = document.getElementById("review-container");

// Notification elements
const successMessageEl = document.getElementById("success-message");
const errorMessageEl = document.getElementById("error-message");

// ==========================================
// 3. Variables
// ==========================================
const QUESTION_TIME_LIMIT = 20; // seconds per question
const POINTS_PER_CORRECT = 10;  // points awarded for a correct answer
const HIGH_SCORE_KEY = "quizMasterHighestScore";

let shuffledQuestions = [];   // holds the shuffled quiz questions for this attempt
let userAnswers = [];         // tracks the user's answer state for every question
let currentQuestionIndex = 0;
let score = 0;
let correctCount = 0;
let wrongCount = 0;
let timeLeft = QUESTION_TIME_LIMIT;
let timerInterval = null;

// ==========================================
// 4. Utility Functions
// ==========================================

// Capitalizes the first letter of a string (e.g. "easy" -> "Easy")
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Fisher-Yates shuffle algorithm - returns a new shuffled array
const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
    }
    return shuffled;
};

// Formats seconds as a MM:SS string for the timer display
const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
};

// ==========================================
// 5. Quiz Functions
// ==========================================

// Prepares a fresh, shuffled set of questions and resets answer tracking
const prepareQuiz = () => {
    shuffledQuestions = shuffleArray(quizData).map((question) => ({
        ...question,
        options: shuffleArray(question.options)
    }));

    userAnswers = shuffledQuestions.map(() => ({
        selectedAnswer: null,
        isCorrect: null,
        answered: false
    }));

    currentQuestionIndex = 0;
    score = 0;
    correctCount = 0;
    wrongCount = 0;
};

// Loads and displays the question at the given index
const loadQuestion = (index) => {
    currentQuestionIndex = index;
    const question = shuffledQuestions[index];
    const answerState = userAnswers[index];

    // Update quiz header info
    questionCounterEl.textContent = `Question ${index + 1} of ${shuffledQuestions.length}`;
    categoryNameEl.textContent = question.category;
    difficultyBadgeEl.textContent = capitalize(question.difficulty);
    difficultyBadgeEl.className = `badge-${question.difficulty}`;

    // Display the question text
    questionTextEl.textContent = question.question;

    // Always populate every answer button with its option text
    answerButtons.forEach((button, i) => {
        button.textContent = question.options[i];
        button.className = "answer-btn";
        button.disabled = false;
    });

    updateProgressBar();
    updateLiveStats();
    stopTimer();

    if (answerState.answered) {
        // Question was already answered (or timed out) - restore its final state
        showAnsweredState(question, answerState);
        timerEl.textContent = "00:00";
    } else {
        // Fresh question - start the countdown
        startTimer();
    }

    updateControlButtons(answerState.answered);
};

// Displays the correct/wrong colors and disables buttons for an answered question
const showAnsweredState = (question, answerState) => {
    answerButtons.forEach((button) => {
        button.disabled = true;
        const optionText = button.textContent;

        if (optionText === question.correctAnswer) {
            button.classList.add("correct");
        }

        if (answerState.selectedAnswer === optionText && !answerState.isCorrect) {
            button.classList.add("wrong");
        }

        if (answerState.selectedAnswer === optionText) {
            button.classList.add("selected");
        }
    });
};

// Updates the Previous / Next / Finish buttons based on quiz progress
const updateControlButtons = (isAnswered) => {
    previousBtn.disabled = currentQuestionIndex === 0;

    const isLastQuestion = currentQuestionIndex === shuffledQuestions.length - 1;

    if (isLastQuestion) {
        nextBtn.hidden = true;
        finishBtn.hidden = false;
        finishBtn.disabled = !isAnswered;
    } else {
        nextBtn.hidden = false;
        finishBtn.hidden = true;
        nextBtn.disabled = !isAnswered;
    }
};

// Handles the user selecting an answer button
const selectAnswer = (selectedIndex) => {
    const answerState = userAnswers[currentQuestionIndex];

    // Prevent answering twice or after the question is already finalized
    if (answerState.answered) {
        return;
    }

    stopTimer();

    const question = shuffledQuestions[currentQuestionIndex];
    const selectedText = question.options[selectedIndex];
    const isCorrect = selectedText === question.correctAnswer;

    answerState.answered = true;
    answerState.selectedAnswer = selectedText;
    answerState.isCorrect = isCorrect;

    if (isCorrect) {
        score += POINTS_PER_CORRECT;
        correctCount++;
    } else {
        wrongCount++;
    }

    showAnsweredState(question, answerState);
    updateLiveStats();
    updateControlButtons(true);
};

// Moves to the next question
const nextQuestion = () => {
    if (currentQuestionIndex < shuffledQuestions.length - 1) {
        loadQuestion(currentQuestionIndex + 1);
    }
};

// Moves to the previous question
const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
        loadQuestion(currentQuestionIndex - 1);
    }
};

// Starts the quiz once the user clicks "Start Quiz"
const startQuiz = () => {
    welcomeScreen.hidden = true;
    loadingIndicator.hidden = false;

    prepareQuiz();

    // Simulate a short loading delay before the quiz begins
    setTimeout(() => {
        loadingIndicator.hidden = true;
        quizScreen.hidden = false;
        loadQuestion(0);
    }, 1000);
};

// Resets everything and returns to the welcome screen
const restartQuiz = () => {
    stopTimer();
    resultScreen.hidden = true;
    welcomeScreen.hidden = false;
};

// ==========================================
// 6. Timer Functions
// ==========================================

// Starts the countdown timer for the current question
const startTimer = () => {
    clearInterval(timerInterval); // guard against duplicate timers
    timeLeft = QUESTION_TIME_LIMIT;
    timerEl.classList.remove("timer-warning");
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 5 && timeLeft > 0) {
            timerEl.classList.add("timer-warning");
        }

        if (timeLeft <= 0) {
            stopTimer();
            handleTimeUp();
        }
    }, 1000);
};

// Stops the countdown timer
const stopTimer = () => {
    clearInterval(timerInterval);
    timerInterval = null;
};

// Updates the on-screen timer text
const updateTimerDisplay = () => {
    timerEl.textContent = formatTime(timeLeft);
};

// Runs when the timer reaches zero without an answer being selected
const handleTimeUp = () => {
    const answerState = userAnswers[currentQuestionIndex];

    if (answerState.answered) {
        return;
    }

    const question = shuffledQuestions[currentQuestionIndex];

    answerState.answered = true;
    answerState.selectedAnswer = null;
    answerState.isCorrect = false;
    wrongCount++;

    showAnsweredState(question, answerState);
    updateLiveStats();
    updateControlButtons(true);
    showError("⏰ Time's Up!");

    // Move on automatically after a short pause
    setTimeout(() => {
        const isLastQuestion = currentQuestionIndex === shuffledQuestions.length - 1;
        if (isLastQuestion) {
            finishQuiz();
        } else {
            nextQuestion();
        }
    }, 1000);
};

// ==========================================
// 7. Score Functions
// ==========================================

// Updates the progress bar to reflect the current question number
const updateProgressBar = () => {
    const percentComplete = Math.round(((currentQuestionIndex + 1) / shuffledQuestions.length) * 100);
    progressBarEl.value = percentComplete;
};

// Updates the live statistics panel
const updateLiveStats = () => {
    const remaining = shuffledQuestions.length - (currentQuestionIndex + 1);

    currentScoreEl.textContent = score;
    correctCountEl.textContent = correctCount;
    wrongCountEl.textContent = wrongCount;
    remainingQuestionsEl.textContent = Math.max(remaining, 0);
};

// ==========================================
// 8. Result Functions
// ==========================================

// Calculates the final percentage and updates the stored highest score
const calculateResults = () => {
    const maxPossibleScore = shuffledQuestions.length * POINTS_PER_CORRECT;
    const percentage = Math.round((score / maxPossibleScore) * 100);

    const storedHighestScore = Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
    const highestScore = Math.max(storedHighestScore, score);
    localStorage.setItem(HIGH_SCORE_KEY, highestScore);

    return { percentage, highestScore };
};

// Returns the performance message and CSS class for a given percentage
const getPerformanceMessage = (percentage) => {
    if (percentage >= 90) {
        return { message: "🏆 Excellent!", className: "performance-excellent" };
    }
    if (percentage >= 75) {
        return { message: "🌟 Great Job!", className: "performance-great" };
    }
    if (percentage >= 60) {
        return { message: "👍 Nice Work!", className: "performance-nice" };
    }
    return { message: "📚 Keep Practicing!", className: "performance-keep-practicing" };
};

// Displays the final results on the result screen
const displayResults = ({ percentage, highestScore }) => {
    finalScoreEl.textContent = score;
    percentageScoreEl.textContent = `${percentage}%`;
    correctCountFinalEl.textContent = correctCount;
    wrongCountFinalEl.textContent = wrongCount;
    totalQuestionsFinalEl.textContent = shuffledQuestions.length;
    highestScoreEl.textContent = highestScore;

    const { message, className } = getPerformanceMessage(percentage);
    performanceMessageEl.textContent = message;
    performanceMessageEl.className = className;
};

// Builds the answer review list shown below the results
const generateReview = () => {
    reviewContainer.innerHTML = "";

    shuffledQuestions.forEach((question, index) => {
        const answerState = userAnswers[index];
        const userAnswerText = answerState.selectedAnswer ?? "No Answer";
        const statusClass = answerState.isCorrect ? "correct" : "wrong";
        const statusText = answerState.isCorrect ? "✅ Correct" : "❌ Wrong";

        const reviewItem = document.createElement("div");
        reviewItem.className = `review-item ${statusClass}`;
        reviewItem.innerHTML = `
            <p class="review-question">Q${index + 1}: ${question.question}</p>
            <p class="review-user-answer">Your Answer: ${userAnswerText}</p>
            <p class="review-correct-answer">Correct Answer: ${question.correctAnswer}</p>
            <p class="review-status">${statusText}</p>
        `;

        reviewContainer.appendChild(reviewItem);
    });
};

// Finalizes and displays the quiz results
const finishQuiz = () => {
    stopTimer();
    quizScreen.hidden = true;

    const results = calculateResults();
    displayResults(results);
    generateReview();

    resultScreen.hidden = false;
};

// ==========================================
// 9. Notification Functions
// ==========================================

// Shows a success notification that hides itself after 2 seconds
const showSuccess = (message) => {
    successMessageEl.textContent = message;
    successMessageEl.hidden = false;

    setTimeout(() => {
        successMessageEl.hidden = true;
    }, 2000);
};

// Shows an error notification that hides itself after 2 seconds
const showError = (message) => {
    errorMessageEl.textContent = message;
    errorMessageEl.hidden = false;

    setTimeout(() => {
        errorMessageEl.hidden = true;
    }, 2000);
};

// ==========================================
// 10. Event Listeners
// ==========================================

// Reflect the real quiz settings on the welcome screen info cards
totalQuestionsValue.textContent = quizData.length;
timePerQuestionValue.textContent = `${QUESTION_TIME_LIMIT}s`;

startQuizBtn.addEventListener("click", startQuiz);

answerButtons.forEach((button, index) => {
    button.addEventListener("click", () => selectAnswer(index));
});

previousBtn.addEventListener("click", previousQuestion);
nextBtn.addEventListener("click", nextQuestion);
finishBtn.addEventListener("click", finishQuiz);
restartBtn.addEventListener("click", restartQuiz);