// Global variables
let currentStep = 1;
const totalSteps = 10;
let userData = {};

// Motivational quotes array
const quotes = [
    "You are stronger than you think.",
    "Every day is a new beginning.",
    "Take care of your body. It's the only place you have to live.",
    "Your mental health is a priority.",
    "Small steps lead to big changes.",
    "Be kind to yourself.",
    "You are not alone in this journey.",
    "Progress, not perfection.",
    "Self-care is not selfish.",
    "Believe in yourself."
];

// DOM element references
const landing = document.getElementById('landing');
const checkin = document.getElementById('checkin');
const result = document.getElementById('result');
const historySection = document.getElementById('history');
const progress = document.getElementById('progress');
const progressBar = document.getElementById('progress-bar');
const steps = document.querySelectorAll('.step');
const backBtn = document.getElementById('back-btn');
const nextBtn = document.getElementById('next-btn');
const startBtn = document.getElementById('start-btn');
const newCheckinBtn = document.getElementById('new-checkin-btn');
const resetBtn = document.getElementById('reset-btn');
const darkModeToggle = document.getElementById('dark-mode-toggle');
const stressSlider = document.getElementById('stress-slider');
const stressValue = document.getElementById('stress-value');
const historyCards = document.getElementById('history-cards');
const greeting = document.getElementById('greeting');
const resultEmoji = document.getElementById('result-emoji');
const motivationalQuote = document.getElementById('motivational-quote');

// Initialize app on DOM load
document.addEventListener('DOMContentLoaded', () => {
    loadDarkMode();
    loadHistory();
    setGreeting();
    setupEventListeners();
});

// Setup all event listeners
function setupEventListeners() {
    startBtn.addEventListener('click', startCheckin);
    backBtn.addEventListener('click', prevStep);
    nextBtn.addEventListener('click', nextStep);
    newCheckinBtn.addEventListener('click', newCheckin);
    resetBtn.addEventListener('click', resetApp);
    darkModeToggle.addEventListener('click', toggleDarkMode);

    // Mood selection buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', (e) => selectMood(e.target));
    });

    // Energy selection buttons
    document.querySelectorAll('.energy-btn').forEach(btn => {
        btn.addEventListener('click', (e) => selectEnergy(e.target));
    });

    // Yes/No buttons for steps 5,6,8,9
    document.querySelectorAll('.yes-no-btn').forEach(btn => {
        btn.addEventListener('click', (e) => selectYesNo(e.target));
    });

    // Option buttons for step 7
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', (e) => selectOption(e.target));
    });

    // Motivation buttons for step 10
    document.querySelectorAll('.motivation-btn').forEach(btn => {
        btn.addEventListener('click', (e) => selectMotivation(e.target));
    });

    // Stress slider input
    stressSlider.addEventListener('input', updateStressValue);

    // Sleep input
    document.getElementById('sleep-input').addEventListener('input', updateNextButtonState);
}

// Show a specific section and hide others
function showSection(section) {
    [landing, checkin, result].forEach(s => s.classList.add('hidden'));
    section.classList.remove('hidden');
}

// Start the check-in process
function startCheckin() {
    currentStep = 1;
    userData = {};
    updateProgress();
    showSteps();
    showSection(checkin);
}

// Display the current step and hide others
function showSteps() {
    steps.forEach((step, index) => {
        if (index + 1 === currentStep) {
            step.classList.remove('hidden');
        } else {
            step.classList.add('hidden');
        }
    });
    backBtn.classList.toggle('hidden', currentStep === 1);
    nextBtn.textContent = currentStep === totalSteps ? 'Finish' : 'Next';
    updateNextButtonState();
}

// Update the enabled/disabled state of the next button
function updateNextButtonState() {
    nextBtn.disabled = !validateCurrentStep();
}

// Update progress text and bar
function updateProgress() {
    progress.textContent = `Step ${currentStep}/${totalSteps}`;
    const progressPercent = (currentStep / totalSteps) * 100;
    progressBar.style.width = `${progressPercent}%`;
}

// Handle next step navigation
function nextStep() {
    if (!validateCurrentStep()) return;

    if (currentStep < totalSteps) {
        currentStep++;
        updateProgress();
        showSteps();
    } else {
        calculateResult();
        showSection(result);
    }
}

// Handle previous step navigation
function prevStep() {
    if (currentStep > 1) {
        currentStep--;
        updateProgress();
        showSteps();
    }
}

// Validate the current step's input
function validateCurrentStep() {
    switch (currentStep) {
        case 1:
            return userData.mood !== undefined;
        case 2:
            const sleep = parseInt(document.getElementById('sleep-input').value);
            if (isNaN(sleep) || sleep < 0 || sleep > 24) return false;
            userData.sleep = sleep;
            return true;
        case 3:
            userData.stress = parseInt(stressSlider.value);
            return true;
        case 4:
            return userData.energy !== undefined;
        case 5:
            return userData.anxious !== undefined;
        case 6:
            return userData.focus !== undefined;
        case 7:
            return userData.overwhelmed !== undefined;
        case 8:
            return userData.breaks !== undefined;
        case 9:
            return userData.social !== undefined;
        case 10:
            return userData.motivation !== undefined;
    }
    return false;
}

// Handle mood selection
function selectMood(btn) {
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    userData.mood = btn.dataset.mood;
    updateNextButtonState();
}

// Handle energy selection
function selectEnergy(btn) {
    document.querySelectorAll('.energy-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    userData.energy = btn.dataset.energy;
    updateNextButtonState();
}

// Handle yes/no selection for steps 5,6,8,9
function selectYesNo(btn) {
    // Clear previous selection in the same step
    const stepDiv = btn.closest('.step');
    stepDiv.querySelectorAll('.yes-no-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    const stepId = stepDiv.id;
    if (stepId === 'step5') userData.anxious = btn.dataset.answer;
    else if (stepId === 'step6') userData.focus = btn.dataset.answer;
    else if (stepId === 'step8') userData.breaks = btn.dataset.answer;
    else if (stepId === 'step9') userData.social = btn.dataset.answer;
    updateNextButtonState();
}

// Handle option selection for step 7
function selectOption(btn) {
    document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    userData.overwhelmed = btn.dataset.option;
    updateNextButtonState();
}

// Handle motivation selection for step 10
function selectMotivation(btn) {
    document.querySelectorAll('.motivation-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    userData.motivation = btn.dataset.motivation;
    updateNextButtonState();
}

// Update stress value display
function updateStressValue() {
    stressValue.textContent = stressSlider.value;
    userData.stress = parseInt(stressSlider.value);
    updateNextButtonState();
}

// Calculate and determine result based on user data
function calculateResult() {
    let score = 0;

    // Mood scoring
    if (userData.mood === 'happy') score += 2;
    else if (userData.mood === 'neutral') score += 1;
    else if (userData.mood === 'sad') score -= 1;
    else if (userData.mood === 'angry') score -= 2;

    // Sleep scoring
    if (userData.sleep >= 7 && userData.sleep <= 9) score += 2;
    else if (userData.sleep >= 5 && userData.sleep <= 6) score += 1;
    else if (userData.sleep < 5) score -= 1;
    else if (userData.sleep > 9) score += 1; // Allow for more sleep

    // Stress scoring
    if (userData.stress <= 3) score += 2;
    else if (userData.stress <= 6) score += 1;
    else score -= 1;

    // Energy scoring
    if (userData.energy === 'high') score += 2;
    else if (userData.energy === 'medium') score += 1;
    else score -= 1;

    // Anxious scoring
    if (userData.anxious === 'no') score += 1;
    else score -= 1;

    // Focus scoring
    if (userData.focus === 'yes') score += 1;
    else score -= 1;

    // Overwhelmed scoring
    if (userData.overwhelmed === 'never') score += 2;
    else if (userData.overwhelmed === 'sometimes') score += 1;
    else score -= 1;

    // Breaks scoring
    if (userData.breaks === 'yes') score += 1;
    else score -= 1;

    // Social scoring
    if (userData.social === 'yes') score += 1;
    else score -= 1;

    // Motivation scoring
    if (userData.motivation === 'high') score += 2;
    else if (userData.motivation === 'medium') score += 1;
    else score -= 1;

    // Determine result based on score
    let resultType, message, suggestions;
    if (score >= 12) {
        resultType = 'Balanced';
        message = 'You\'re doing great! Keep up the good work.';
        suggestions = [
            'Maintain your healthy habits.',
            'Consider light exercise to stay energized.',
            'Reflect on what\'s working well for you.'
        ];
    } else if (score >= 5) {
        resultType = 'Moderate';
        message = 'You\'re in a moderate state. Small adjustments can make a big difference.';
        suggestions = [
            'Aim for better sleep quality.',
            'Try some stress-relief activities.',
            'Stay connected with loved ones.'
        ];
    } else {
        resultType = 'Needs Attention';
        message = 'It seems like you\'re experiencing some challenges. Take care of yourself!';
        suggestions = [
            'Try to get more restful sleep tonight.',
            'Consider talking to a friend or professional.',
            'Practice deep breathing or meditation.'
        ];
    }

    displayResult(resultType, message, suggestions);
    saveHistory(resultType);
}

// Display the result with emoji and quote
function displayResult(resultType, message, suggestions) {
    // Set emoji based on result
    let emoji;
    switch (resultType) {
        case 'Balanced':
            emoji = '😊';
            break;
        case 'Moderate':
            emoji = '😐';
            break;
        case 'Needs Attention':
            emoji = '😞';
            break;
    }
    resultEmoji.textContent = emoji;

    document.getElementById('result-title').textContent = resultType;
    document.getElementById('result-message').textContent = message;

    const suggestionsList = document.getElementById('suggestions');
    suggestionsList.innerHTML = '';
    suggestions.forEach(suggestion => {
        const li = document.createElement('li');
        li.textContent = suggestion;
        suggestionsList.appendChild(li);
    });

    // Set random motivational quote
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    motivationalQuote.textContent = `"${randomQuote}"`;
}

// Navigate back to landing for new check-in
function newCheckin() {
    showSection(landing);
}

// Reset the app to start check-in again
function resetApp() {
    currentStep = 1;
    userData = {};
    updateProgress();
    showSteps();
    showSection(checkin);
}

// Save check-in history to localStorage
function saveHistory(resultType) {
    const history = JSON.parse(localStorage.getItem('wellnessHistory') || '[]');
    const checkinData = {
        date: new Date().toLocaleDateString(),
        ...userData,
        result: resultType
    };
    history.unshift(checkinData);
    if (history.length > 3) history.pop();
    localStorage.setItem('wellnessHistory', JSON.stringify(history));
    loadHistory();
}

// Load and display history from localStorage
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('wellnessHistory') || '[]');
    historyCards.innerHTML = '';
    history.forEach(item => {
        const card = document.createElement('div');
        card.className = 'history-card';
        card.innerHTML = `
            <h4>${item.date}</h4>
            <p>Mood: ${item.mood}, Sleep: ${item.sleep}h, Stress: ${item.stress}/10, Energy: ${item.energy}</p>
            <p>Result: ${item.result}</p>
        `;
        historyCards.appendChild(card);
    });
}

// Toggle dark mode and save preference
function toggleDarkMode() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('darkMode', isDark);
    darkModeToggle.textContent = isDark ? '☀️' : '🌙';
}

// Load dark mode preference on startup
function loadDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark');
        darkModeToggle.textContent = '☀️';
    }
}

// Set greeting based on current time
function setGreeting() {
    const hour = new Date().getHours();
    let greetingText;
    if (hour < 12) {
        greetingText = 'Good Morning';
    } else if (hour < 18) {
        greetingText = 'Good Afternoon';
    } else {
        greetingText = 'Good Evening';
    }
    greeting.textContent = greetingText;
}