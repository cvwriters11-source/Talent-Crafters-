"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { finishCoachingAction } from "@/lib/actions";
import {
  SAM_NUDGE,
  SAM_WARMUP,
  samTurnReply,
  type CoachingQuestion,
} from "@/lib/coaching";

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};

type Phase = "intro" | "asking" | "listening" | "typing" | "thinking" | "replying" | "closing";
type ChatLine = { from: "sam" | "you"; text: string };

/** Turn -1 is the warm-up chat before the first question. */
const WARMUP = -1;

// How long a pause ends an answer, and how long Sam waits when nothing is said.
const PAUSE_ENDS_ANSWER_MS = 5200;
const PENDING_WORDS_GRACE_MS = 7500;
const THINK_BEFORE_REPLY_MS = 1800;
const PAUSE_BEFORE_NEXT_MS = 900;
const NUDGE_AFTER_MS = 15000;
const GIVE_UP_AFTER_MS = 40000;
const WARMUP_GIVE_UP_MS = 12000;

const AFRICAN_MALE_VOICES = [/luke.*south africa/i, /abeo/i, /chilemba/i, /elimu/i, /en-za.*male/i];
const FEMALE_VOICES = /leah|ezinne|asilia|imani|rehema|female|woman|zira|susan|hazel|samantha|karen|moira|tessa|victoria|fiona|veena/i;
const AFRICAN_LANGS = /^en[-_](za|ng|ke|tz|gh|ug)/i;

function pickVoice(voices: SpeechSynthesisVoice[]) {
  for (const pattern of AFRICAN_MALE_VOICES) {
    const match = voices.find((voice) => pattern.test(voice.name));
    if (match) return { voice: match, african: true };
  }
  const regional = voices.find((voice) => AFRICAN_LANGS.test(voice.lang) && !FEMALE_VOICES.test(voice.name));
  if (regional) return { voice: regional, african: true };
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith("en") && !FEMALE_VOICES.test(voice.name));
  const male = english.find((voice) => /male|guy|david|daniel|ryan|christopher|eric|andrew|brian|george|mark|james/i.test(voice.name));
  return { voice: male ?? english[0] ?? voices[0] ?? null, african: false };
}

function sentences(text: string) {
  return text.match(/[^.!?]+[.!?]*/g)?.map((part) => part.trim()).filter(Boolean) ?? [text];
}

function recognitionClass() {
  const scope = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

function clock(date: Date) {
  return date.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function duration(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

const ICONS = {
  phone: <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />,
  check: <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />,
  repeat: <path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" />,
  keyboard: <path d="M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2zm0 3h2v2h-2zM8 8h2v2H8zm0 3h2v2H8zm-1 2H5v-2h2zm0-3H5V8h2zm9 7H8v-2h8zm0-4h-2v-2h2zm0-3h-2V8h2zm3 3h-2v-2h2zm0-3h-2V8h2z" />,
  mic: <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z" />,
  send: <path d="M2 21 23 12 2 3v7l15 2-15 2z" />,
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

function CallButton({ icon, label, onClick, tone = "plain", disabled }: { icon: keyof typeof ICONS; label: string; onClick: () => void; tone?: "plain" | "go" | "end"; disabled?: boolean }) {
  return (
    <button type="button" className={`call-btn ${tone}`} onClick={onClick} disabled={disabled}>
      <span><Icon name={icon} /></span>
      {label}
    </button>
  );
}

function Phone({ children, now }: { children: ReactNode; now: Date | null }) {
  return (
    <div className="phone">
      <div className="phone-screen">
        <div className="phone-status" aria-hidden="true">
          <span>{now ? clock(now) : ""}</span>
          <span className="phone-notch" />
          <span className="phone-signal"><i /><i /><i /><i /></span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SamInterview({
  sessionId,
  firstName,
  position,
  officePhone,
  script,
  questions,
  cloudVoice,
}: {
  sessionId: string;
  firstName: string;
  position: string | null;
  officePhone: string;
  script: string[];
  questions: CoachingQuestion[];
  cloudVoice: boolean;
}) {
  const questionCount = questions.length;
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<Phase>("intro");
  const [current, setCurrent] = useState(WARMUP);
  const [speaking, setSpeaking] = useState(false);
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [answers, setAnswers] = useState<string[]>(() => Array(questionCount).fill(""));
  const [warmupAnswer, setWarmupAnswer] = useState("");
  const [interim, setInterim] = useState("");
  const [micOk, setMicOk] = useState(true);
  const [voiceNote, setVoiceNote] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  const [callStart, setCallStart] = useState<number | null>(null);
  const [saving, startSaving] = useTransition();

  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const cloudRef = useRef(cloudVoice);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const runRef = useRef(0);
  const answersRef = useRef<string[]>(answers);
  const warmupRef = useRef("");
  const interimRef = useRef("");
  const micOkRef = useRef(true);
  const recognitionRef = useRef<Recognition | null>(null);
  const wantListeningRef = useRef(false);
  const watchRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    if (!recognitionClass()) {
      micOkRef.current = false;
      setMicOk(false);
    }
    const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
    const load = () => {
      if (!synth) return;
      const { voice, african } = pickVoice(synth.getVoices());
      voiceRef.current = voice;
      if (!cloudRef.current) {
        setVoiceNote(african ? "" : "For Sam's South African voice, open this page in Microsoft Edge.");
      }
    };
    load();
    synth?.addEventListener("voiceschanged", load);
    return () => {
      clearInterval(timer);
      synth?.removeEventListener("voiceschanged", load);
      runRef.current += 1;
      hush();
      stopListening();
    };
  }, []);

  useEffect(() => {
    const box = chatRef.current;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [chat, interim, phase]);

  function turnAnswer(turn: number) {
    return turn === WARMUP ? warmupRef.current : answersRef.current[turn];
  }

  function setTurnAnswer(turn: number, value: string) {
    if (turn === WARMUP) {
      warmupRef.current = value;
      setWarmupAnswer(value);
      return;
    }
    answersRef.current = answersRef.current.map((answer, i) => (i === turn ? value : answer));
    setAnswers(answersRef.current);
  }

  function hush() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    audioRef.current?.pause();
  }

  function speakWithBrowser(text: string) {
    return new Promise<void>((settle) => {
      if (!("speechSynthesis" in window)) return settle();
      let done = false;
      const resolve = () => {
        if (done) return;
        done = true;
        clearTimeout(fallback);
        settle();
      };
      // Some browsers never fire onend, so stop waiting once the text should have finished.
      const fallback = setTimeout(resolve, text.split(/\s+/).length * 580 + 2800);
      window.speechSynthesis.cancel();
      const parts = sentences(text);
      parts.forEach((part, index) => {
        const utterance = new SpeechSynthesisUtterance(part);
        if (voiceRef.current) {
          utterance.voice = voiceRef.current;
          utterance.lang = voiceRef.current.lang;
        } else {
          utterance.lang = "en-ZA";
        }
        utterance.rate = 0.88;
        utterance.pitch = 0.9;
        if (index === parts.length - 1) {
          utterance.onend = () => resolve();
          utterance.onerror = () => resolve();
        }
        window.speechSynthesis.speak(utterance);
      });
    });
  }

  async function playAudio(audio: HTMLAudioElement) {
    audioRef.current = audio;
    await new Promise<void>((resolve, reject) => {
      audio.onended = () => resolve();
      audio.onpause = () => resolve();
      audio.onerror = () => reject(new Error("audio failed"));
      audio.play().catch(reject);
    });
  }

  async function speakWithCloud(query: string) {
    await playAudio(new Audio(`/api/interview/voice?session=${encodeURIComponent(sessionId)}&${query}`));
  }

  async function speakTurn(turn: number, answer: string) {
    const response = await fetch("/api/interview/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session: sessionId, turn, answer }),
    });
    if (!response.ok) throw new Error("audio failed");
    const url = URL.createObjectURL(await response.blob());
    try {
      await playAudio(new Audio(url));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function wait(ms: number) {
    return new Promise<void>((resolve) => setTimeout(resolve, ms));
  }

  /** Sam says a line. Resolves false when the conversation moved on while he was talking. */
  async function say(text: string, cloudQuery: string, run: number) {
    setChat((lines) => [...lines, { from: "sam", text }]);
    setSpeaking(true);
    try {
      if (cloudRef.current) {
        try {
          await speakWithCloud(cloudQuery);
        } catch {
          cloudRef.current = false;
          if (runRef.current === run) await speakWithBrowser(text);
        }
      } else {
        await speakWithBrowser(text);
      }
    } finally {
      if (runRef.current === run) setSpeaking(false);
    }
    return runRef.current === run;
  }

  async function askMicrophone() {
    if (!micOkRef.current) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      return true;
    } catch {
      micOkRef.current = false;
      setMicOk(false);
      return false;
    }
  }

  async function begin() {
    setStarted(true);
    setCallStart(Date.now());
    const run = ++runRef.current;
    await askMicrophone();
    if (runRef.current !== run) return;
    setPhase("intro");
    if (!(await say(script[0], "line=0", run))) return;
    setPhase("asking");
    if (!(await say(SAM_WARMUP, "warmup=ask", run))) return;
    awaitAnswer(WARMUP, run);
  }

  async function ask(index: number, run: number) {
    setCurrent(index);
    setPhase("asking");
    if (!(await say(script[index + 1], `line=${index + 1}`, run))) return;
    awaitAnswer(index, run);
  }

  function awaitAnswer(turn: number, run: number) {
    setCurrent(turn);
    if (micOkRef.current) listen(turn, run, { startedAt: Date.now(), nudged: turn === WARMUP });
    else setPhase("typing");
  }

  function stopListening() {
    wantListeningRef.current = false;
    if (watchRef.current) clearInterval(watchRef.current);
    watchRef.current = null;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    interimRef.current = "";
    setInterim("");
  }

  function listen(turn: number, run: number, wait: { startedAt: number; nudged: boolean }) {
    const SpeechRecognition = recognitionClass();
    if (!SpeechRecognition) {
      setPhase("typing");
      return;
    }
    stopListening();
    let lastHeard = 0;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-ZA";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let finalText = "";
      let pending = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else pending += result[0].transcript;
      }
      lastHeard = Date.now();
      if (finalText.trim()) {
        const answer = turnAnswer(turn);
        setTurnAnswer(turn, `${answer}${answer && !answer.endsWith(" ") ? " " : ""}${finalText.trim()}`);
      }
      interimRef.current = pending;
      setInterim(pending);
    };
    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed" || event.error === "audio-capture") {
        micOkRef.current = false;
        setMicOk(false);
        stopListening();
        if (runRef.current === run) setPhase("typing");
      }
    };
    recognition.onend = () => {
      if (!wantListeningRef.current || recognitionRef.current !== recognition) return;
      try {
        recognition.start();
      } catch {
        // Starting twice throws; the next result or the watcher carries on.
      }
    };
    recognitionRef.current = recognition;
    wantListeningRef.current = true;
    try {
      recognition.start();
    } catch {
      setPhase("typing");
      return;
    }
    setPhase("listening");

    watchRef.current = setInterval(() => {
      if (runRef.current !== run) return stopListening();
      const now = Date.now();
      const heardSomething = Boolean(turnAnswer(turn).trim() || interimRef.current.trim());
      if (heardSomething) {
        const quiet = now - lastHeard;
        if (quiet > PENDING_WORDS_GRACE_MS || (quiet > PAUSE_ENDS_ANSWER_MS && !interimRef.current.trim())) void respond(turn);
        return;
      }
      if (now - wait.startedAt > (turn === WARMUP ? WARMUP_GIVE_UP_MS : GIVE_UP_AFTER_MS)) {
        void respond(turn);
      } else if (!wait.nudged && now - wait.startedAt > NUDGE_AFTER_MS) {
        stopListening();
        void (async () => {
          if (await say(SAM_NUDGE.replace("{name}", firstName), "reply=nudge", run)) listen(turn, run, { ...wait, nudged: true });
        })();
      }
    }, 500);
  }

  /** The candidate has finished: Sam listens, answers what they said, gives a tip, then moves on. */
  async function respond(turn: number) {
    const run = ++runRef.current;
    const leftover = interimRef.current.trim();
    stopListening();
    hush();
    if (leftover) {
      const previous = turnAnswer(turn);
      setTurnAnswer(turn, `${previous}${previous ? " " : ""}${leftover}`);
    }
    const answer = turnAnswer(turn).trim();
    if (answer) setChat((lines) => [...lines, { from: "you", text: answer }]);
    setPhase("thinking");
    await wait(THINK_BEFORE_REPLY_MS);
    if (runRef.current !== run) return;
    setPhase("replying");

    const question = turn === WARMUP ? null : questions[turn];
    const reply = samTurnReply(answer, firstName, question, position, turn === WARMUP);
    setChat((lines) => [...lines, { from: "sam", text: reply.text }]);
    setSpeaking(true);
    try {
      if (cloudRef.current) {
        try {
          await speakTurn(turn, answer);
        } catch {
          cloudRef.current = false;
          if (runRef.current === run) await speakWithBrowser(reply.text);
        }
      } else {
        await speakWithBrowser(reply.text);
      }
    } finally {
      if (runRef.current === run) setSpeaking(false);
    }
    if (runRef.current !== run) return;

    if (reply.listenAgain) {
      setTurnAnswer(turn, "");
      awaitAnswer(turn, run);
      return;
    }
    if (turn === WARMUP) {
      await wait(PAUSE_BEFORE_NEXT_MS);
      if (runRef.current !== run) return;
      await ask(0, run);
      return;
    }
    if (turn + 1 < questionCount) {
      await wait(PAUSE_BEFORE_NEXT_MS);
      if (runRef.current !== run) return;
      await ask(turn + 1, run);
      return;
    }
    await close(run);
  }

  async function close(run: number) {
    setPhase("closing");
    const last = script.length - 1;
    await say(script[last], `line=${last}`, run);
    startSaving(() => finishCoachingAction(sessionId, answersRef.current));
  }

  function repeat() {
    const run = ++runRef.current;
    stopListening();
    hush();
    if (current === WARMUP) {
      void say(SAM_WARMUP, "warmup=ask", run).then((still) => still && awaitAnswer(WARMUP, run));
    } else {
      void ask(current, run);
    }
  }

  function speakInstead() {
    const run = ++runRef.current;
    listen(current, run, { startedAt: Date.now(), nudged: true });
  }

  function endCall() {
    if (!window.confirm("End the interview now? Sam will prepare your report from the questions you have answered so far.")) return;
    const run = ++runRef.current;
    stopListening();
    hush();
    void close(run);
  }

  if (!started) {
    return (
      <div className="call-wrap">
        <Phone now={now}>
          <div className="call-lobby">
            <div className="sam-avatar big" aria-hidden="true">S</div>
            <h2>Sam</h2>
            <p className="call-role">Interview coach · Talent Crafters</p>
            {position ? <p className="call-chip">Preparing for: {position}</p> : null}
            <p className="call-hint">
              {firstName}, this works like a real phone interview. Sam will speak, then listen. Answer out loud, or ask him if something is unclear. He will answer you, then give you a tip.
            </p>
            <p className="call-hint muted">Turn your sound on and allow the microphone when your browser asks.</p>
            <button type="button" className="call-start" onClick={begin} aria-label="Start the interview call">
              <Icon name="phone" />
            </button>
            <span className="call-start-label">Start interview</span>
          </div>
        </Phone>
      </div>
    );
  }

  const inQuestions = current >= 0;
  const status =
    phase === "closing" || saving
      ? "Preparing your report…"
      : phase === "listening"
        ? interim || turnAnswer(current)
          ? "Listening…"
          : "Your turn to speak"
        : phase === "typing"
          ? "Your turn to answer"
          : phase === "thinking"
            ? "Sam is thinking…"
            : speaking
              ? "Speaking…"
              : "…";
  const liveAnswer = current === WARMUP ? warmupAnswer : answers[current] ?? "";
  const done = inQuestions ? current + (phase === "replying" || phase === "closing" ? 1 : 0) : 0;

  return (
    <div className="call-wrap">
      <Phone now={now}>
        <header className="call-head">
          <div className={`sam-avatar${speaking ? " talking" : ""}${phase === "listening" ? " listening" : ""}`} aria-hidden="true">S</div>
          <div className="call-who">
            <b>Sam</b>
            <span>{status}</span>
          </div>
          <div className="call-meta">
            <span className="call-timer">{callStart && now ? duration(now.getTime() - callStart) : "00:00"}</span>
            <span>{inQuestions ? `Q${current + 1} of ${questionCount}` : "Welcome"}</span>
          </div>
        </header>
        <div className="call-progress" aria-hidden="true"><span style={{ width: `${(done / questionCount) * 100}%` }} /></div>
        {position ? <p className="call-topic">Interview preparation · {position}</p> : null}

        <div className="call-chat" aria-live="polite" ref={chatRef}>
          {chat.map((entry, index) => (
            <p key={index} className={`call-bubble ${entry.from}`}>{entry.text}</p>
          ))}
          {phase === "listening" && (liveAnswer || interim) ? (
            <p className="call-bubble you live">
              {liveAnswer} <span>{interim}</span>
            </p>
          ) : null}
          {phase === "listening" && !liveAnswer && !interim ? <p className="call-listening"><i /><i /><i /> Listening</p> : null}
        </div>

        {phase === "closing" || saving ? (
          <div className="call-advert">
            <p>Need help with your CV or interview?</p>
            {officePhone ? <a href={`tel:${officePhone.replace(/[^\d+]/g, "")}`}>Call Talent Crafters · {officePhone}</a> : null}
          </div>
        ) : voiceNote || !micOk ? (
          <p className="call-note">{!micOk ? "Sam cannot hear you in this browser, so type your answers. Use Chrome or Edge to speak." : voiceNote}</p>
        ) : null}

        {phase === "typing" ? (
          <form
            className="call-type"
            onSubmit={(event) => {
              event.preventDefault();
              void respond(current);
            }}
          >
            <textarea
              value={liveAnswer}
              onChange={(event) => setTurnAnswer(current, event.target.value)}
              rows={3}
              autoFocus
              aria-label="Your answer"
              placeholder="Type your answer…"
            />
            <button type="submit" className="call-send" aria-label="Send answer"><Icon name="send" /></button>
          </form>
        ) : null}

        <footer className="call-controls">
          {phase === "listening" ? (
            <>
              <CallButton icon="repeat" label="Repeat" onClick={repeat} />
              <CallButton icon="check" label="I'm done" tone="go" onClick={() => void respond(current)} />
              <CallButton icon="keyboard" label="Type" onClick={() => { stopListening(); setPhase("typing"); }} />
            </>
          ) : phase === "typing" ? (
            <>
              <CallButton icon="repeat" label="Repeat" onClick={repeat} />
              {micOk ? <CallButton icon="mic" label="Speak" onClick={speakInstead} /> : null}
            </>
          ) : null}
          <CallButton icon="phone" label="End" tone="end" onClick={endCall} disabled={phase === "closing" || saving} />
        </footer>
      </Phone>
    </div>
  );
}
