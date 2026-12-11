"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header/Header";
import styles from "./quiz.module.css";

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which shape has 3 straight sides and 3 pointy corners?",
    options: [
      { id: "a", text: "Circle", emoji: "⚪", correct: false },
      { id: "b", text: "Triangle", emoji: "🔺", correct: true },
      { id: "c", text: "Square", emoji: "⏹️", correct: false },
      { id: "d", text: "Star", emoji: "⭐", correct: false },
    ],
    funFact: "A slice of delicious pizza is shaped like a triangle! 🍕",
  },
  {
    id: 2,
    question: "What color do you get when you mix Red 🔴 and Yellow 🟡 together?",
    options: [
      { id: "a", text: "Blue", emoji: "🔵", correct: false },
      { id: "b", text: "Green", emoji: "🟢", correct: false },
      { id: "c", text: "Orange", emoji: "🟠", correct: true },
      { id: "d", text: "Purple", emoji: "🟣", correct: false },
    ],
    funFact: "Red + Yellow = Bright Orange, like a juicy sweet orange fruit! 🍊",
  },
  {
    id: 3,
    question: "Which friendly animal has a long curved trunk and big floppy ears?",
    options: [
      { id: "a", text: "Fish", emoji: "🐟", correct: false },
      { id: "b", text: "Cat", emoji: "🐱", correct: false },
      { id: "c", text: "Elephant", emoji: "🐘", correct: true },
      { id: "d", text: "Butterfly", emoji: "🦋", correct: false },
    ],
    funFact: "Elephants use their trunks to drink water, trumpet, and pick up leaves! 🐘",
  },
  {
    id: 4,
    question: "Which shape has 4 equal sides and 4 neat corners?",
    options: [
      { id: "a", text: "Square", emoji: "⏹️", correct: true },
      { id: "b", text: "Rectangle", emoji: "▭", correct: false },
      { id: "c", text: "Circle", emoji: "⚪", correct: false },
      { id: "d", text: "Triangle", emoji: "🔺", correct: false },
    ],
    funFact: "A toy building block or picture frame is often a square! 🔲",
  },
  {
    id: 5,
    question: "When a butterfly or leaf has two matching halves, what is it called?",
    options: [
      { id: "a", text: "Symmetry (Half Tracing)", emoji: "🦋", correct: true },
      { id: "b", text: "Puzzle Piece", emoji: "🧩", correct: false },
      { id: "c", text: "Coloring Book", emoji: "🎨", correct: false },
      { id: "d", text: "Rainbow Arch", emoji: "🌈", correct: false },
    ],
    funFact: "Symmetry means both sides match each other like a mirror! 🪞",
  },
];

// Audio feedback helper
function playChime(isCorrect) {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (isCorrect) {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12); // A5
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.setValueAtTime(220, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
    }
  } catch (err) {
    console.warn("Audio playback not supported:", err);
  }
}

export default function QuizPage() {
  const router = useRouter();

  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function checkUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user && isMounted) {
            setUserName(data.user.firstName);
          }
        }
      } catch (err) {
        console.warn("Auth check error in quiz:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    checkUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const currentQ = QUIZ_QUESTIONS[currentIndex] || QUIZ_QUESTIONS[0];

  function handleSelectOption(opt) {
    if (isAnswered) return;
    setSelectedOption(opt);
    setIsAnswered(true);

    if (opt.correct) {
      setScore((prev) => prev + 1);
      playChime(true);
    } else {
      playChime(false);
    }
  }

  function handleNext() {
    if (currentIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
    }
  }

  function handleRestart() {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setIsAnswered(false);
    setIsFinished(false);
  }

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.container} style={{ textAlign: "center", paddingTop: "100px" }}>
          <div style={{ fontSize: "56px", animation: "bounceSmall 1.2s infinite" }}>🧩</div>
          <h2 style={{ fontSize: "28px", marginTop: "16px", color: "#263238" }}>
            Loading Little Art Quiz...
          </h2>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />

      <div className={styles.container}>
        <Header userName={userName} showBack={true} backUrl="/" />

        <div className={styles.hero}>
          <div className={styles.heroBadge}>
            <span>🧩</span> Drawing & Art Quiz
          </div>
          <h1 className={styles.title}>Little Art Quiz</h1>
          <p className={styles.subtitle}>
            Test your knowledge of shapes, animals, and bright colors!
          </p>
        </div>

        <div className={styles.quizCard}>
          {!isFinished ? (
            <>
              <div className={styles.quizTopRow}>
                <span className={styles.questionBadge}>
                  Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
                </span>
                <span className={styles.scoreBadge}>
                  <span>⭐</span> Score: {score}
                </span>
              </div>

              <h2 className={styles.questionTitle}>{currentQ.question}</h2>

              {/* Large Answer Buttons */}
              <div className={styles.optionsGrid}>
                {currentQ.options.map((opt) => {
                  let statusClass = "";
                  if (isAnswered) {
                    if (opt.correct) {
                      statusClass = styles.correctOption;
                    } else if (selectedOption?.id === opt.id) {
                      statusClass = styles.wrongOption;
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`${styles.optionBtn} ${statusClass}`}
                      onClick={() => handleSelectOption(opt)}
                      disabled={isAnswered}
                    >
                      <span className={styles.optionEmoji}>{opt.emoji}</span>
                      <span className={styles.optionText}>{opt.text}</span>
                      {isAnswered && opt.correct && <span>✅</span>}
                      {isAnswered &&
                        selectedOption?.id === opt.id &&
                        !opt.correct && <span>❌</span>}
                    </button>
                  );
                })}
              </div>

              {/* Instant Feedback Banner */}
              {isAnswered && (
                <div
                  className={`${styles.feedbackBanner} ${
                    selectedOption?.correct
                      ? styles.correctFeedback
                      : styles.wrongFeedback
                  }`}
                >
                  <span>
                    {selectedOption?.correct
                      ? `🎉 Brilliant! ${currentQ.funFact}`
                      : `Almost! The correct answer is: ${
                          currentQ.options.find((o) => o.correct)?.text
                        }. ${currentQ.funFact}`}
                  </span>
                  <button
                    type="button"
                    className={styles.nextBtn}
                    onClick={handleNext}
                  >
                    {currentIndex < QUIZ_QUESTIONS.length - 1
                      ? "Next Question 🚀"
                      : "See My Score! 🏆"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className={styles.completionView}>
              <div className={styles.completionEmoji}>🏆</div>
              <h2 className={styles.completionTitle}>Quiz Completed!</h2>
              <p className={styles.completionDesc}>
                You scored <strong>{score}</strong> out of{" "}
                <strong>{QUIZ_QUESTIONS.length}</strong>!
              </p>
              <div className={styles.starsTrophy}>
                {"⭐".repeat(Math.max(1, score))}
              </div>
              <p style={{ color: "#16a34a", fontWeight: "800", fontSize: "16px" }}>
                {score >= 4
                  ? "🌟 Wow! You are a certified Kutty Oviyam Art Genius!"
                  : "🎨 Great effort! Try again to get a perfect score!"}
              </p>

              <div className={styles.completionActions}>
                <button
                  type="button"
                  className={styles.primaryAction}
                  onClick={handleRestart}
                >
                  Try Again 🔄
                </button>
                <button
                  type="button"
                  className={styles.secondaryAction}
                  onClick={() => router.push("/rewards")}
                >
                  View Rewards 🏆
                </button>
                <button
                  type="button"
                  className={styles.secondaryAction}
                  onClick={() => router.push("/")}
                >
                  Back to Home 🏠
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={styles.backHomeRow}>
          <button
            type="button"
            className={styles.backHomeBtn}
            onClick={() => router.push("/")}
          >
            <span>🏠</span> Home Dashboard
          </button>
        </div>
      </div>
    </main>
  );
}
