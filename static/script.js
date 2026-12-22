const button = document.getElementById("openGreeting");
const greeting = document.getElementById("greetingContent");

button.addEventListener("click", function() {
    greeting.classList.remove("hidden");
    greeting.classList.add("show");

    button.style.display = "none";
});

const secondButton = document.getElementById("openSecondMessage");
const secondMessage = document.getElementById("secondMessage");

const firstMessage = document.querySelector(".message");

secondButton.addEventListener("click", function() {
    firstMessage.classList.add("hide");

    secondButton.style.display = "none";

setTimeout(function() {
    secondMessage.classList.add("show");
    console.log(secondMessage.className);
}, 800);
});

// =================================
// СОВМЕСТНАЯ АНИМАЦИЯ КОТИКОВ
// =================================

const catsContainer = document.querySelector(".cats-container");

function startHeartTails() {
    if (!catsContainer) return;

    // Запускаем движение хвостиков
    catsContainer.classList.add("heart-tails");

    // Через 4 секунды возвращаем котиков в обычное состояние
    setTimeout(() => {
        catsContainer.classList.remove("heart-tails");
    }, 4000);

    // Следующая совместная сцена через случайный промежуток
    const nextDelay = 25000 + Math.random() * 15000;

    setTimeout(startHeartTails, nextDelay);
}

// Первая сцена появится не сразу
setTimeout(startHeartTails, 10000);