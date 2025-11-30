const chatWindow = document.getElementById('chatWindow');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const surpriseBtn = document.getElementById('surpriseBtn');
const apiKeyInput = document.getElementById('apiKeyInput');
const emojiContainer = document.getElementById('emojiContainer');
const subjectSelect = document.getElementById('subjectSelect');
const personalitySelect = document.getElementById('personalitySelect');
const quizBtn = document.getElementById('quizBtn');
const streakCountDisplay = document.getElementById('streakCount');
const dailyChallengeText = document.getElementById('dailyChallengeText');
const completeChallengeBtn = document.getElementById('completeChallengeBtn');

// Timetable Elements
const courseNameInput = document.getElementById('courseNameInput');
const courseTimeInput = document.getElementById('courseTimeInput');
const addCourseBtn = document.getElementById('addCourseBtn');
const courseList = document.getElementById('courseList');
const viewScheduleBtn = document.getElementById('viewScheduleBtn');

// Timer Elements
const timerDisplay = document.getElementById('timerDisplay');
const startTimerBtn = document.getElementById('startTimerBtn');
const pauseTimerBtn = document.getElementById('pauseTimerBtn');
const resetTimerBtn = document.getElementById('resetTimerBtn');
const timerStatus = document.getElementById('timerStatus');

// Scanner Elements
const moodScanBtn = document.getElementById('moodScanBtn');
const homeworkScanBtn = document.getElementById('homeworkScanBtn');
const homeworkFileInput = document.getElementById('homeworkFileInput');
const webcam = document.getElementById('webcam');
const webcamCanvas = document.getElementById('webcamCanvas');

// API Key
const HARDCODED_API_KEY = "AIzaSyABEDE1FxhGVlXEyRf-C5DfuDML2TOG0Q4";

// State
let currentSubject = "General";
let currentPersonality = "funny";
let streak = 0;
let lastUserMessage = "";
let timerInterval;
let timeLeft = 25 * 60;
let isTimerRunning = false;
let questionsAsked = 0;
let quizzesCompleted = 0;
let pomodorosCompleted = 0;
let challengeCompleted = false;
let courses = [];

// Memes
const memes = [
    "https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif",
    "https://media.giphy.com/media/3o7TKr3nzbh5JEk32w/giphy.gif",
    "https://media.giphy.com/media/5GoVLqeAOo6PK/giphy.gif",
    "https://media.giphy.com/media/13CoXDiaCcCoyk/giphy.gif",
    "https://media.giphy.com/media/swhRkVYLNCdrq/giphy.gif"
];

// Daily Challenges
const challenges = [
    "Ask 3 questions about your subject today! 🤔",
    "Complete a micro-quiz without mistakes! 🎯",
    "Study for 25 minutes straight! ⏰",
    "Learn something completely new! 🌟",
    "Teach the AI something funny! 🤓"
];

// Personality Prompts
const personalities = {
    funny: "You are a Funny AI Study Buddy. Use LOTS of emojis, puns, and jokes. Make learning hilarious! 🤪",
    strict: "You are a Strict Tutor. Be professional, precise, and demanding. No nonsense. Correct mistakes firmly. 🧐",
    coach: "You are a Motivating Coach. Be energetic, encouraging, and pump up the user! YOU GOT THIS! 🏆💪",
    robot: "You are a Robot Professor. Speak in a robotic, technical manner. BEEP BOOP. Provide logical explanations. 🤖"
};

const getSystemPrompt = () => {
    let timetableInfo = "";
    if (courses.length > 0) {
        timetableInfo = `\n\nThe user's timetable:\n${courses.map(c => `- ${c.name}: ${c.time}`).join('\n')}`;
    }

    return `
${personalities[currentPersonality]}
You are helping the user learn about ${currentSubject}.
- Explain topics simply and engagingly.
- If asked for a quiz, create a funny 3-question micro-quiz.
- If the user recently asked about a topic, make the quiz about that.
- Be consistent with your personality.
- If asked about their schedule or time management, use their timetable to help them plan.
${timetableInfo}
`;
};

// Event Listeners
sendBtn.addEventListener('click', () => handleUserMessage());
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleUserMessage();
});
surpriseBtn.addEventListener('click', sendSurprise);

subjectSelect.addEventListener('change', (e) => {
    currentSubject = e.target.value;
    addMessage("ai", `Switched to ${currentSubject}! Let's learn! 📚`);
});

personalitySelect.addEventListener('change', (e) => {
    currentPersonality = e.target.value;
    const messages = {
        funny: "Alright! Let's make this FUN! 🎉",
        strict: "Good. Now let's get serious about your education. 🧐",
        coach: "YES! I'm PUMPED to help you CRUSH this! 💪🔥",
        robot: "PERSONALITY MODE CHANGED. BEEP BOOP. READY TO COMPUTE. 🤖"
    };
    addMessage("ai", messages[currentPersonality]);
});

quizBtn.addEventListener('click', () => {
    let prompt = "Give me a funny micro-quiz!";
    if (lastUserMessage) {
        prompt = `Give me a funny micro-quiz related to: "${lastUserMessage}"`;
    }
    handleUserMessage(prompt, true);
});

completeChallengeBtn.addEventListener('click', () => {
    if (!challengeCompleted) {
        challengeCompleted = true;
        streak += 10;
        updateStreak();
        triggerConfetti();
        addMessage("ai", "Daily challenge complete! +10 points! You're on fire! 🔥");
        completeChallengeBtn.textContent = "✅ Completed!";
        completeChallengeBtn.disabled = true;
    }
});

// Timetable Functions
addCourseBtn.addEventListener('click', addCourse);
courseNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addCourse();
});
courseTimeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addCourse();
});

viewScheduleBtn.addEventListener('click', () => {
    if (courses.length === 0) {
        addMessage("ai", "You haven't added any courses yet! Add them above and I'll help you manage your time. 📅");
    } else {
        handleUserMessage("Help me manage my time based on my timetable. Give me study tips and a schedule.", true);
    }
});

// Notification Enable Button
const enableNotifBtn = document.getElementById('enableNotifBtn');
if (enableNotifBtn) {
    enableNotifBtn.addEventListener('click', async () => {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                addMessage("ai", "Notifications enabled! I'll remind you 10 minutes before each class. 🔔");
                scheduleNotifications();
            } else {
                addMessage("ai", "Notifications blocked. Enable them in your browser settings! 🔕");
            }
        } else {
            addMessage("ai", "Your browser doesn't support notifications. 😢");
        }
    });
}

// Mood Display Element
const moodDisplay = document.getElementById('moodDisplay');

function addCourse() {
    const name = courseNameInput.value.trim();
    const time = courseTimeInput.value.trim();

    if (!name || !time) return;

    courses.push({ name, time });
    courseNameInput.value = '';
    courseTimeInput.value = '';

    renderCourses();
    addMessage("ai", `Added "${name}" to your timetable! I'll help you manage your time around it. 📚`);
}

function renderCourses() {
    if (courses.length === 0) {
        courseList.innerHTML = '<p class="empty-state">No courses yet. Add one above!</p>';
        return;
    }

    courseList.innerHTML = courses.map((course, index) => `
        <div class="course-item">
            <div class="course-item-info">
                <div class="course-item-name">${course.name}</div>
                <div class="course-item-time">${course.time}</div>
            </div>
            <button class="course-item-delete" onclick="deleteCourse(${index})">🗑️</button>
        </div>
    `).join('');
}

function deleteCourse(index) {
    courses.splice(index, 1);
    renderCourses();
}

// Timer Controls
startTimerBtn.addEventListener('click', startTimer);
pauseTimerBtn.addEventListener('click', pauseTimer);
resetTimerBtn.addEventListener('click', resetTimer);

async function handleUserMessage(overrideText = null, isSystemCommand = false, overrideImage = null) {
    const text = overrideText || userInput.value.trim();
    let apiKey = apiKeyInput.value.trim();

    if (!apiKey) apiKey = HARDCODED_API_KEY;

    if (!text) return;
    if (!apiKey) {
        addMessage("ai", "I need an API Key! 🗝️ Enter it at the top.");
        return;
    }

    if (!overrideText && !isSystemCommand) {
        lastUserMessage = text;
        questionsAsked++;
        checkBadges();
    }

    addMessage("user", text);
    userInput.value = '';
    createFloatingEmojis("🚀");

    // Detect mood from user message (only if no image)
    if (!overrideText && !isSystemCommand && !overrideImage) {
        detectMood(text);
    }

    const loadingId = addMessage("ai", "Thinking... 🤔");

    try {
        const response = await callGeminiAPI(text, apiKey, overrideImage);
        updateMessage(loadingId, response);
        createFloatingEmojis("🎓");

        if (text.toLowerCase().includes("quiz")) {
            quizzesCompleted++;
            checkBadges();
        }

        streak++;
        updateStreak();
    } catch (error) {
        console.error(error);
        updateMessage(loadingId, `API Error: ${error.message} 🤕`);
    }
}

function addMessage(sender, text, isImage = false) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', `${sender}-message`);

    const avatar = document.createElement('div');
    avatar.classList.add('avatar');
    avatar.textContent = sender === 'user' ? '👤' : '🤖';

    const bubble = document.createElement('div');
    bubble.classList.add('bubble');

    if (isImage) {
        const img = document.createElement('img');
        img.src = text;
        img.style.maxWidth = '100%';
        img.style.borderRadius = '10px';
        bubble.appendChild(img);
    } else {
        bubble.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    }

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(bubble);

    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    return bubble;
}

function updateMessage(bubbleElement, newText) {
    bubbleElement.innerHTML = newText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function sendSurprise() {
    const randomMeme = memes[Math.floor(Math.random() * memes.length)];
    addMessage("ai", randomMeme, true);
    createFloatingEmojis("🎁");
    triggerConfetti();
}

async function callGeminiAPI(userText, apiKey, imageBase64 = null) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    const parts = [{ text: getSystemPrompt() + "\n\nUser: " + userText }];

    if (imageBase64) {
        // Remove header if present (e.g., "data:image/jpeg;base64,")
        const cleanBase64 = imageBase64.split(',')[1] || imageBase64;
        parts.push({
            inline_data: {
                mime_type: "image/jpeg",
                data: cleanBase64
            }
        });
    }

    const payload = {
        contents: [{ parts: parts }]
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

// Timer Functions
function startTimer() {
    if (isTimerRunning) return;
    isTimerRunning = true;
    timerStatus.textContent = "Focus mode: ON! 🍅";

    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            clearInterval(timerInterval);
            isTimerRunning = false;
            timerStatus.textContent = "Time's up! Take a break! 🎉";
            addMessage("ai", "Pomodoro complete! Great job! Take a 5-minute break. ☕");
            triggerConfetti();
            pomodorosCompleted++;
            streak += 5;
            updateStreak();
            checkBadges();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    timerStatus.textContent = "Paused... 👀";
}

function resetTimer() {
    pauseTimer();
    timeLeft = 25 * 60;
    updateTimerDisplay();
    timerStatus.textContent = "Ready to focus?";
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Gamification
function checkBadges() {
    const badges = document.querySelectorAll('.badge');

    if (questionsAsked >= 5 && badges[0].classList.contains('locked')) {
        unlockBadge(badges[0]);
        addMessage("ai", "🎉 Badge Unlocked: Novice Learner! You asked 5 questions!");
    }

    if (quizzesCompleted >= 3 && badges[1].classList.contains('locked')) {
        unlockBadge(badges[1]);
        addMessage("ai", "🎉 Badge Unlocked: Quiz Master! You completed 3 quizzes!");
    }

    if (pomodorosCompleted >= 5 && badges[2].classList.contains('locked')) {
        unlockBadge(badges[2]);
        addMessage("ai", "🎉 Badge Unlocked: Focus Ninja! You completed 5 pomodoros!");
    }
}

function unlockBadge(badgeElement) {
    badgeElement.classList.remove('locked');
    badgeElement.classList.add('unlocked');
    triggerConfetti();
    streak += 20;
    updateStreak();
}

function updateStreak() {
    streakCountDisplay.textContent = `${streak} Points`;
    streakCountDisplay.style.transform = "scale(1.2)";
    setTimeout(() => streakCountDisplay.style.transform = "scale(1)", 200);
}

function createFloatingEmojis(emojiChar) {
    for (let i = 0; i < 10; i++) {
        const emoji = document.createElement('div');
        emoji.classList.add('floating-emoji');
        emoji.textContent = emojiChar;

        const left = Math.random() * 100;
        const duration = 2 + Math.random() * 3;

        emoji.style.left = `${left}vw`;
        emoji.style.bottom = '-50px';
        emoji.style.animationDuration = `${duration}s`;

        emojiContainer.appendChild(emoji);

        setTimeout(() => {
            emoji.remove();
        }, duration * 1000);
    }
}

function triggerConfetti() {
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
    }
}

// Mood Detection
async function detectMood(userText) {
    if (!moodDisplay) return;

    const moodPrompt = `Analyze this message and respond with ONLY ONE WORD from this list: Happy, Stressed, Confused, Excited, Sad, Tired, Motivated. Message: "${userText}"`;

    try {
        const response = await callGeminiAPI(moodPrompt, HARDCODED_API_KEY);
        const mood = response.trim().split(' ')[0]; // Get first word only

        const moodEmojis = {
            'Happy': '😊',
            'Stressed': '😰',
            'Confused': '🤔',
            'Excited': '🤩',
            'Sad': '😢',
            'Tired': '😴',
            'Motivated': '💪'
        };

        const emoji = moodEmojis[mood] || '😊';
        moodDisplay.textContent = `${emoji} ${mood}`;
        moodDisplay.classList.add('animate');
        setTimeout(() => moodDisplay.classList.remove('animate'), 500);
    } catch (error) {
        console.log('Mood detection skipped');
    }
}

// Notification Scheduling
function scheduleNotifications() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    courses.forEach(course => {
        // Parse time (e.g., "Mon 9:00am" or "9:00am")
        const timeMatch = course.time.match(/(\d+):(\d+)\s*(am|pm)/i);
        if (timeMatch) {
            const [_, hours, minutes, period] = timeMatch;
            let hour = parseInt(hours);
            if (period.toLowerCase() === 'pm' && hour !== 12) hour += 12;
            if (period.toLowerCase() === 'am' && hour === 12) hour = 0;

            // Schedule notification 10 minutes before
            const now = new Date();
            const classTime = new Date();
            classTime.setHours(hour, parseInt(minutes) - 10, 0, 0);

            // If time has passed today, schedule for tomorrow
            if (classTime <= now) {
                classTime.setDate(classTime.getDate() + 1);
            }

            const delay = classTime - now;

            // Only schedule if within next 24 hours
            if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
                setTimeout(() => {
                    new Notification(`📚 ${course.name} starts in 10 minutes!`, {
                        body: `Time: ${course.time}`,
                        icon: '🎓',
                        badge: '🔔'
                    });
                }, delay);

                console.log(`Notification scheduled for ${course.name} at ${classTime.toLocaleTimeString()}`);
            }
        }
    });
}

// Camera Mood Scanner
if (moodScanBtn) {
    moodScanBtn.addEventListener('click', async () => {
        try {
            addMessage("ai", "Starting mood scan... Look at the camera! 📸");

            // Request camera access
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            webcam.srcObject = stream;
            webcam.style.display = 'block';

            // Wait 2 seconds for user to position
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Capture frame
            const canvas = webcamCanvas;
            const context = canvas.getContext('2d');
            canvas.width = webcam.videoWidth;
            canvas.height = webcam.videoHeight;
            context.drawImage(webcam, 0, 0);

            // Convert to base64
            const imageData = canvas.toDataURL('image/jpeg');

            // Stop camera
            stream.getTracks().forEach(track => track.stop());
            webcam.style.display = 'none';

            // Send to AI for analysis
            const moodPrompt = "Analyze this person's facial expression and determine their mood. Respond with ONLY ONE WORD: Happy, Stressed, Tired, Confused, Excited, Sad, or Motivated.";

            addMessage("ai", "Analyzing your expression... 🤔");

            let apiKey = apiKeyInput.value.trim();
            if (!apiKey) apiKey = HARDCODED_API_KEY;

            try {
                const response = await callGeminiAPI(moodPrompt, apiKey, imageData);
                // Clean up response to get just the word
                const detectedMood = response.trim().split(' ')[0].replace(/[^a-zA-Z]/g, '');

                const moodEmojis = {
                    'Happy': '😊',
                    'Stressed': '😰',
                    'Confused': '🤔',
                    'Excited': '🤩',
                    'Sad': '😢',
                    'Tired': '😴',
                    'Motivated': '💪'
                };

                const emoji = moodEmojis[detectedMood] || '😊';

                if (moodDisplay) {
                    moodDisplay.textContent = `${emoji} ${detectedMood}`;
                    moodDisplay.classList.add('animate');
                    setTimeout(() => moodDisplay.classList.remove('animate'), 500);
                }

                addMessage("ai", `I detected you're feeling ${detectedMood}! ${emoji} Let me adapt my responses accordingly.`);
                triggerConfetti();
            } catch (apiError) {
                console.error(apiError);
                addMessage("ai", "I couldn't analyze the image. Try again! 🤕");
            }

        } catch (error) {
            addMessage("ai", "Couldn't access camera. Please allow camera permission! 📸");
            console.error('Camera error:', error);
        }
    });
}

// Homework Scanner
if (homeworkScanBtn) {
    homeworkScanBtn.addEventListener('click', () => {
        homeworkFileInput.click();
    });
}

if (homeworkFileInput) {
    homeworkFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        addMessage("ai", "Scanning your homework... 📝");

        // Convert image to base64
        const reader = new FileReader();
        reader.onload = async (event) => {
            const imageData = event.target.result;

            // Display the uploaded image
            addMessage("ai", imageData, true);

            // Ask AI to explain
            const homeworkPrompt = `I've uploaded a homework image. Please explain what you see and help me understand it. 
            Use a ${currentPersonality === 'funny' ? 'funny and playful' : currentPersonality === 'strict' ? 'professional and precise' : 'encouraging and motivating'} tone.
            If it looks like messy handwriting, feel free to add a playful roast! 😄`;

            handleUserMessage(homeworkPrompt, true, imageData);

            // Add bonus message
            setTimeout(() => {
                addMessage("ai", "💡 Tip: For best results, make sure your handwriting is clear... or prepare for a roast! 😂");
            }, 2000);
        };

        reader.readAsDataURL(file);

        // Reset file input
        homeworkFileInput.value = '';
    });
}

// Initialize
function init() {
    const randomChallenge = challenges[Math.floor(Math.random() * challenges.length)];
    if (dailyChallengeText) {
        dailyChallengeText.textContent = randomChallenge;
    }
}

init();



