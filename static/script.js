(() => {
    "use strict";

    const envelopeStage = document.getElementById("envelopeStage");
    const waxSeal = document.querySelector(".wax-seal");
    const openGreetingBtn = document.getElementById("openGreeting");
    const greetingContent = document.getElementById("greetingContent");
    const firstMessage = document.getElementById("firstMessage");
    const secondMessage = document.getElementById("secondMessage");
    const openSecondBtn = document.getElementById("openSecondMessage");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let envelopeOpening = false;
    let greetingOpened = false;
    let secondOpened = false;

    function initEnvelopeExperience() {
        if (
            !envelopeStage ||
            !openGreetingBtn ||
            !greetingContent ||
            !firstMessage ||
            !secondMessage ||
            !openSecondBtn
        ) {
            return;
        }

        envelopeStage.hidden = false;
        greetingContent.hidden = true;
        secondMessage.hidden = true;
        firstMessage.hidden = false;
        openGreetingBtn.hidden = false;
        openSecondBtn.hidden = false;

        function showLetterSheet() {
            if (greetingOpened) return;
            greetingOpened = true;

            envelopeStage.hidden = true;
            openGreetingBtn.hidden = true;
            greetingContent.hidden = false;
            greetingContent.classList.add("is-open");

            firstMessage.focus({ preventScroll: true });
            greetingContent.scrollIntoView({
                behavior: reducedMotionQuery.matches ? "auto" : "smooth",
                block: "start",
            });
        }

        function triggerEnvelopeOpen() {
            if (envelopeOpening || greetingOpened) return;
            envelopeOpening = true;

            if (reducedMotionQuery.matches) {
                showLetterSheet();
                return;
            }

            envelopeStage.classList.add("is-opening");
            window.setTimeout(showLetterSheet, 640);
        }

        openGreetingBtn.addEventListener("click", triggerEnvelopeOpen);

        if (waxSeal) {
            waxSeal.addEventListener("click", triggerEnvelopeOpen);
        }

        openSecondBtn.addEventListener("click", () => {
            if (!greetingOpened || secondOpened) return;
            secondOpened = true;

            openSecondBtn.hidden = true;
            firstMessage.hidden = true;
            secondMessage.hidden = false;
            secondMessage.classList.add("is-visible");

            secondMessage.focus({ preventScroll: true });
            secondMessage.scrollIntoView({
                behavior: reducedMotionQuery.matches ? "auto" : "smooth",
                block: "start",
            });
        });
    }

    function initCatsScene() {
        const catScene = document.getElementById("catScene");
        const catsTrigger = document.getElementById("catsTrigger");
        const gingerCat = document.getElementById("gingerCat");
        const blackCat = document.getElementById("blackCat");
        const gingerTail = document.getElementById("gingerTail");
        const blackTail = document.getElementById("blackTail");
        const heartSparkle = document.getElementById("heartSparkle");

        if (!catScene || !gingerCat || !blackCat || !gingerTail || !blackTail) {
            return;
        }

        const sceneWidth = catScene.viewBox.baseVal.width || 360;

        const idleTail = [
            [114, 122],
            [132, 124, 146, 116, 150, 99],
            [154, 84, 150, 72, 142, 70],
            [134, 68, 130, 75, 133, 83],
        ];

        const heartTail = [
            [128, 122],
            [148, 127, 166, 124, 180, 112],
            [198, 96, 217, 74, 214, 52],
            [211, 28, 190, 24, 180, 46],
        ];

        const FIRST_SCENE_DELAY = 10000;
        const MIN_REPEAT_DELAY = 25000;
        const REPEAT_JITTER = 15000;
        const SCENE_DURATION = 4000;
        const APPROACH_DURATION = 1150;
        const RELEASE_START = 2850;

        let rafId = 0;
        let nextTimerId = 0;
        let reducedTimerId = 0;
        let currentAmount = 0;

        function buildPath(segments) {
            const [start, ...curves] = segments;
            const move = `M${start[0].toFixed(2)} ${start[1].toFixed(2)}`;
            const beziers = curves
                .map((c) => `C${c.map((v) => v.toFixed(2)).join(" ")}`)
                .join(" ");
            return `${move} ${beziers}`;
        }

        function smoothstep(t) {
            const clamped = Math.max(0, Math.min(1, t));
            return clamped * clamped * (3 - 2 * clamped);
        }

        function renderPose(amount) {
            const t = Math.max(0, Math.min(1, amount));
            currentAmount = t;
            const gingerSegments = idleTail.map((seg, row) =>
                seg.map((val, col) => val + (heartTail[row][col] - val) * t)
            );
            const blackSegments = gingerSegments.map((seg) =>
                seg.map((val, idx) => (idx % 2 === 0 ? sceneWidth - val : val))
            );

            gingerTail.setAttribute("d", buildPath(gingerSegments));
            blackTail.setAttribute("d", buildPath(blackSegments));

            const gingerX = 16 + 14 * t;
            const blackX = 204 - 14 * t;
            gingerCat.setAttribute("transform", `translate(${gingerX.toFixed(2)} 20)`);
            blackCat.setAttribute("transform", `translate(${blackX.toFixed(2)} 20)`);

            const idleScale = Math.max(0, 1 - t / 0.35);
            catScene.style.setProperty("--idle-tail-motion", idleScale.toFixed(3));
            catScene.classList.toggle("is-heart-active", t >= 0.35);

            if (heartSparkle) {
                const sparkleOpacity = t > 0.78 ? (t - 0.78) / 0.22 : 0;
                heartSparkle.setAttribute("opacity", sparkleOpacity.toFixed(3));
            }
        }

        function scheduleNext(delayMs) {
            window.clearTimeout(nextTimerId);
            nextTimerId = window.setTimeout(runHeartScene, delayMs);
        }

        function runHeartScene() {
            window.cancelAnimationFrame(rafId);
            window.clearTimeout(reducedTimerId);

            const nextDelay = MIN_REPEAT_DELAY + Math.random() * REPEAT_JITTER;

            if (reducedMotionQuery.matches) {
                renderPose(1);
                reducedTimerId = window.setTimeout(() => {
                    renderPose(0);
                }, SCENE_DURATION);
                scheduleNext(nextDelay);
                return;
            }

            const startAmount = currentAmount;
            const approachMs = startAmount >= 0.99 ? 0 : Math.max(180, APPROACH_DURATION * (1 - startAmount));
            const holdMs = RELEASE_START - APPROACH_DURATION;
            const releaseMs = SCENE_DURATION - RELEASE_START;
            const totalDuration = approachMs + holdMs + releaseMs;
            const startedAt = performance.now();

            function step(now) {
                const elapsed = Math.max(0, now - startedAt);
                let amount = 0;

                if (elapsed < approachMs) {
                    amount = startAmount + (1 - startAmount) * smoothstep(elapsed / approachMs);
                } else if (elapsed < approachMs + holdMs) {
                    amount = 1;
                } else if (elapsed < totalDuration) {
                    amount = smoothstep((totalDuration - elapsed) / releaseMs);
                } else {
                    amount = 0;
                }

                renderPose(amount);

                if (elapsed < totalDuration) {
                    rafId = window.requestAnimationFrame(step);
                } else {
                    rafId = 0;
                }
            }

            rafId = window.requestAnimationFrame(step);
            scheduleNext(nextDelay);
        }

        renderPose(0);

        if (catsTrigger) {
            catsTrigger.addEventListener("click", () => {
                runHeartScene();
            });
        }

        const startTimer = () => {
            if (!nextTimerId) {
                scheduleNext(FIRST_SCENE_DELAY);
            }
        };
        if (document.readyState === "complete") {
            startTimer();
        } else {
            window.addEventListener("load", startTimer, { once: true });
        }
    }

    initEnvelopeExperience();
    initCatsScene();
    document.documentElement.dataset.cardReady = "1";
})();
