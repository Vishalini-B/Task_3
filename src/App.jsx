import { useState, useEffect, useRef, useCallback } from "react";

const QUESTIONS = [
  {
    category: "Solar System",
    q: "Which planet has the most confirmed moons in our solar system?",
    options: ["Jupiter", "Saturn", "Uranus", "Neptune"],
    answer: 1,
    fact: "Saturn leads with 146 confirmed moons as of 2024 — many discovered recently by powerful ground-based telescopes.",
  },
  {
    category: "Speed of Light",
    q: "What is the approximate speed of light in a vacuum?",
    options: ["150,000 km/s", "299,792 km/s", "500,000 km/s", "1,080,000 km/s"],
    answer: 1,
    fact: "Light travels ~299,792 km/s. Sunlight takes about 8 minutes 20 seconds to reach Earth across 150 million km.",
  },
  {
    category: "Space Exploration",
    q: "Which Apollo mission first landed humans on the Moon?",
    options: ["Apollo 8", "Apollo 10", "Apollo 11", "Apollo 13"],
    answer: 2,
    fact: "Apollo 11 landed on July 20, 1969. Neil Armstrong and Buzz Aldrin walked the surface while Michael Collins orbited above.",
  },
  {
    category: "Galaxies",
    q: "Which galaxy is on a collision course with the Milky Way?",
    options: ["Triangulum", "Andromeda", "Whirlpool", "Sombrero"],
    answer: 1,
    fact: "Andromeda (M31) approaches at ~110 km/s and will merge with us in ~4.5 billion years — yet star-on-star collision is unlikely.",
  },
  {
    category: "Planetary Science",
    q: "A day on Venus is longer than its year. What causes this?",
    options: [
      "It has no atmosphere",
      "It is very far from the Sun",
      "It rotates extremely slowly",
      "It spins on a flat axis",
    ],
    answer: 2,
    fact: "Venus takes 243 Earth days to rotate once but only 225 days to orbit the Sun — making its day longer than its year!",
  },
  {
    category: "Black Holes",
    q: "What is the 'point of no return' around a black hole called?",
    options: ["Photon Sphere", "Accretion Disk", "Singularity", "Event Horizon"],
    answer: 3,
    fact: "Beyond the Event Horizon, not even light can escape. This is why black holes appear completely dark to outside observers.",
  },
  {
    category: "Cosmology",
    q: "What is the estimated age of the universe?",
    options: ["4.5 billion years", "10 billion years", "13.8 billion years", "20 billion years"],
    answer: 2,
    fact: "Scientists determined the universe's age by studying the Cosmic Microwave Background — the faint afterglow of the Big Bang.",
  },
  {
    category: "Stars",
    q: "What spectral classification is our Sun?",
    options: ["Red Giant (M-type)", "White Dwarf (D-type)", "Yellow Dwarf (G-type)", "Blue Giant (O-type)"],
    answer: 2,
    fact: "The Sun is a G-type main-sequence star. In ~5 billion years it will expand into a Red Giant, likely engulfing Mercury and Venus.",
  },
  {
    category: "Space Missions",
    q: "Which spacecraft has traveled farthest from Earth?",
    options: ["Pioneer 10", "Voyager 1", "New Horizons", "Cassini"],
    answer: 1,
    fact: "Voyager 1 (launched 1977) entered interstellar space in 2012 and is now over 23 billion km from Earth — a human record.",
  },
  {
    category: "Dark Universe",
    q: "What makes up approximately 68% of the total energy in the universe?",
    options: ["Dark Matter", "Ordinary Matter", "Dark Energy", "Neutrinos"],
    answer: 2,
    fact: "Dark Energy (~68%) is an unknown force accelerating cosmic expansion. Ordinary matter — everything we can see — is just ~5%.",
  },
];

const LOCAL_FACTS = [
  "One million Earths could fit inside the Sun.",
  "Neutron stars can spin up to 700 times per second.",
  "The Moon's footprints will last millions of years (no wind to erase them).",
  "Space is completely silent — sound needs a medium to travel.",
  "A year on Mercury lasts only 88 Earth days.",
  "The Milky Way contains an estimated 100–400 billion stars.",
  "Jupiter's Great Red Spot is a storm older than 350 years.",
  "Ice water exists in permanently shadowed craters on the Moon.",
  "The universe is expanding faster than the speed of light at its edges.",
  "Mars has the tallest volcano in the solar system — Olympus Mons.",
];

const KEYS = ["A", "B", "C", "D"]
function Starfield() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let stars = [];
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: 240 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.4 + 0.2,
        speed: Math.random() * 0.012 + 0.003,
        alpha: Math.random(),
        dir: Math.random() > 0.5 ? 1 : -1,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((s) => {
        s.alpha += s.speed * s.dir;
        if (s.alpha > 1 || s.alpha < 0) s.dir *= -1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.alpha.toFixed(2)})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
export default function SpaceQuiz() {
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null); // index chosen
  const [answered, setAnswered] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [done, setDone] = useState(false);
  const [fact, setFact] = useState("Loading space fact…");
  const [factFading, setFactFading] = useState(false);
  const [cardKey, setCardKey] = useState(0);
  const factIndexRef = useRef(0);


  const fetchFact = useCallback(async () => {
    setFactFading(true);
    setTimeout(async () => {
      let text = LOCAL_FACTS[factIndexRef.current % LOCAL_FACTS.length];
      factIndexRef.current++;
      try {
        const res = await fetch(
          "https://uselessfacts.jsph.pl/api/v2/facts/random?language=en"
        );
        if (res.ok) {
          const data = await res.json();
          if (data.text) text = data.text;
        }
      } catch (_) {}
      setFact(text);
      setFactFading(false);
    }, 350);
  }, []);

  useEffect(() => {
    fetchFact();
  }, [current, fetchFact]);

  
  const selectAnswer = (idx) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === QUESTIONS[current].answer) setScore((s) => s + 1);
    setShowNext(true);
  };

  const nextQuestion = () => {
    const next = current + 1;
    if (next >= QUESTIONS.length) {
      setDone(true);
    } else {
      setCurrent(next);
      setSelected(null);
      setAnswered(false);
      setShowNext(false);
      setCardKey((k) => k + 1);
    }
  };

  const restart = () => {
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setAnswered(false);
    setShowNext(false);
    setDone(false);
    setCardKey((k) => k + 1);
  };

  const q = QUESTIONS[current];
  const progress = done ? 100 : (current / QUESTIONS.length) * 100;

 
  const getRank = () => {
    if (score === 10) return { label: "SPACE LEGEND", emoji: "🌌", color: "from-yellow-400 to-orange-400", text: "text-black" };
    if (score >= 7)  return { label: "STAR EXPERT",  emoji: "⭐", color: "from-cyan-400 to-blue-600",   text: "text-white" };
    if (score >= 4)  return { label: "SPACE CADET",  emoji: "🚀", color: "from-pink-500 to-purple-600", text: "text-white" };
    return              { label: "EARTH ROOKIE",  emoji: "🌍", color: "from-slate-600 to-slate-700",  text: "text-slate-300" };
  };

  
  const optionStyle = (idx) => {
    if (!answered) return "border-slate-700 hover:border-cyan-400 hover:bg-cyan-400/5 hover:translate-x-1";
    if (idx === q.answer) return "border-emerald-400 bg-emerald-400/10";
    if (idx === selected && idx !== q.answer) return "border-red-500 bg-red-500/10";
    return "border-slate-700 opacity-50";
  };
  const keyStyle = (idx) => {
    if (!answered) return "bg-slate-700 text-cyan-400";
    if (idx === q.answer) return "bg-emerald-400 text-black";
    if (idx === selected && idx !== q.answer) return "bg-red-500 text-white";
    return "bg-slate-700 text-slate-500";
  };

  return (
    <>
      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Exo+2:wght@300;400;600&display=swap');
        body { font-family: 'Exo 2', sans-serif; background: #03030f; }
        .font-orbitron { font-family: 'Orbitron', monospace; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .anim-fadeup { animation: fadeUp 0.45s cubic-bezier(.4,0,.2,1) both; }
      `}</style>

      <Starfield />

      
      <div className="relative z-10 min-h-screen px-4 pb-16 pt-6 flex flex-col items-center">
        <div className="w-full max-w-2xl">

         
          <header className="text-center pt-8 pb-8">
            <h1 className="font-orbitron font-black text-3xl sm:text-4xl md:text-5xl bg-linear-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent tracking-widest">
              SPACE QUIZ
            </h1>
            <p className="mt-2 text-slate-500 text-xs sm:text-sm tracking-[3px] uppercase font-light">
              Test Your Cosmic Knowledge
            </p>
          </header>

          
          <div className="flex items-center justify-between mb-2">
            <span className="font-orbitron text-xs text-slate-500 tracking-widest">
              {done ? QUESTIONS.length : current} / {QUESTIONS.length}
            </span>
            <span className="font-orbitron text-xs text-yellow-400 bg-slate-800 border border-slate-700 rounded-full px-4 py-1">
              ⭐ SCORE: {score}
            </span>
          </div>

        
          <div className="w-full h-1.5 bg-slate-800 rounded-full mb-6 overflow-hidden">
            <div
              className="h-full bg-linear-to-r from-cyan-400 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

         
          {done ? (
            <div className="anim-fadeup bg-slate-900 border border-slate-700 rounded-2xl p-8 sm:p-12 text-center shadow-2xl">
              {(() => {
                const rank = getRank();
                const wrong = QUESTIONS.length - score;
                return (
                  <>
                    <div className="text-6xl sm:text-7xl mb-4">{rank.emoji}</div>
                    <h2 className="font-orbitron font-black text-white text-xl sm:text-2xl mb-2">
                      Mission Complete!
                    </h2>
                    <div className="font-orbitron font-black text-5xl sm:text-6xl bg-linear-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent my-4">
                      {score} / 10
                    </div>
                    <p className="text-slate-400 text-sm mb-6">
                      You answered {score} question{score !== 1 ? "s" : ""} correctly
                    </p>
                    <span
                      className={`inline-block font-orbitron font-bold text-sm tracking-widest px-6 py-2 rounded-full bg-linear-to-r ${rank.color} ${rank.text} mb-8`}
                    >
                      {rank.label}
                    </span>

                   
                    <div className="grid grid-cols-3 gap-3 mb-8">
                      {[
                        { num: score, label: "Correct", cls: "text-emerald-400" },
                        { num: wrong, label: "Wrong",   cls: "text-red-400" },
                        { num: `${Math.round((score / 10) * 100)}%`, label: "Score", cls: "text-cyan-400" },
                      ].map((item) => (
                        <div key={item.label} className="bg-slate-800/60 border border-slate-700 rounded-xl py-4 px-2">
                          <div className={`font-orbitron font-black text-2xl sm:text-3xl ${item.cls}`}>
                            {item.num}
                          </div>
                          <div className="text-slate-500 text-xs mt-1 uppercase tracking-widest">
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={restart}
                      className="w-full max-w-xs font-orbitron font-bold text-sm tracking-widest bg-linear-to-r from-pink-500 to-purple-600 text-white py-4 rounded-xl hover:opacity-85 hover:-translate-y-0.5 transition-all"
                    >
                      🔄 LAUNCH AGAIN
                    </button>
                  </>
                );
              })()}
            </div>
          ) : (
           
            <div key={cardKey} className="anim-fadeup bg-slate-900 border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-2xl">

            
              <span className="font-orbitron text-xs text-cyan-400 border border-cyan-400/40 rounded px-3 py-1 tracking-widest uppercase">
                {q.category}
              </span>

              
              <h2 className="font-orbitron font-bold text-white text-base sm:text-lg md:text-xl mt-4 mb-1 leading-snug">
                {q.q}
              </h2>
              <p className="text-slate-500 text-xs mb-6 tracking-wider">
                Question {current + 1} of {QUESTIONS.length}
              </p>

              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {q.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => selectAnswer(idx)}
                    disabled={answered}
                    className={`flex items-center gap-3 border rounded-xl px-4 py-3 text-left text-slate-200 text-sm sm:text-base font-normal transition-all duration-200 disabled:cursor-default ${optionStyle(idx)}`}
                  >
                    <span className={`font-orbitron text-xs font-bold w-7 h-7 flex items-center justify-center rounded-md shrink-0 transition-colors duration-200 ${keyStyle(idx)}`}>
                      {KEYS[idx]}
                    </span>
                    {opt}
                  </button>
                ))}
              </div>

          
              {answered && (
                <div
                  className={`mt-5 rounded-xl px-4 py-3 text-sm leading-relaxed anim-fadeup ${
                    selected === q.answer
                      ? "bg-emerald-400/10 border border-emerald-400/30 text-emerald-300"
                      : "bg-red-500/10 border border-red-500/30 text-red-300"
                  }`}
                >
                  <strong className="block mb-1 font-semibold">
                    {selected === q.answer ? "✅ Correct!" : "❌ Not quite!"}
                  </strong>
                  {q.fact}
                </div>
              )}

              
              {showNext && (
                <button
                  onClick={nextQuestion}
                  className="anim-fadeup mt-5 w-full font-orbitron font-bold text-sm tracking-widest bg-linear-to-r from-cyan-400 to-blue-600 text-black py-4 rounded-xl hover:opacity-85 hover:-translate-y-0.5 transition-all"
                >
                  {current + 1 === QUESTIONS.length ? "SEE RESULTS →" : "NEXT QUESTION →"}
                </button>
              )}
            </div>
          )}

          
          {!done && (
            <div className="mt-5 bg-cyan-400/5 border border-cyan-400/20 rounded-xl px-4 py-3">
              <span className="font-orbitron text-xs text-cyan-500 tracking-widest block mb-1">
                ⚡ LIVE FACT
              </span>
              <p
                className={`text-slate-400 text-xs sm:text-sm leading-relaxed transition-opacity duration-300 ${
                  factFading ? "opacity-0" : "opacity-100"
                }`}
              >
                {fact}
              </p>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
