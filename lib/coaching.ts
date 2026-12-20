export type CoachingLevel = "junior" | "mid" | "senior";

// "story" answers are marked on STAR elements; "general" on length and key points; "brief" only needs a short, clear reply.
export type CoachingQuestion = {
  text: string;
  tip: string;
  answer?: string;
  style?: "story" | "general" | "brief";
  keywords?: string[];
};

const JUNIOR_QUESTIONS: CoachingQuestion[] = [
  {
    text: "Tell me about yourself.",
    answer:
      "Thank you for the opportunity. My name is [Full Name]. I am a motivated and hardworking individual with an interest in developing my career in [Industry/Field]. I have developed skills in communication, teamwork, problem-solving and time management through my studies and previous experiences. I am eager to gain practical experience, learn from experienced professionals and contribute positively to the organisation.",
    tip: "Don't tell your entire life story. Focus on your education, skills, strengths and career interests.",
    style: "general",
    keywords: ["studied", "qualification", "diploma", "degree", "skills", "communication", "teamwork", "learn", "career", "experience"],
  },
  {
    text: "Why do you want to work for our company?",
    answer:
      "I am interested in joining your organisation because I believe it offers an opportunity to develop professionally while contributing to the company's goals. I have researched your organisation and I am particularly interested in the work you do. I would appreciate the opportunity to learn, grow and become a valuable member of your team.",
    tip: "Show that you researched the company. Mention something specific about what it does.",
    style: "general",
    keywords: ["research", "company", "organisation", "grow", "learn", "contribute", "team", "goals"],
  },
  {
    text: "Why should we hire you?",
    answer:
      "You should consider me because I am hardworking, adaptable and willing to learn. Although I am still developing my professional experience, I bring a positive attitude, commitment and the ability to work well with others. I am prepared to take on responsibilities and give my best to the organisation.",
    tip: "Match two or three of your strengths to what the job needs, and stay confident.",
    style: "general",
    keywords: ["hardworking", "adaptable", "willing to learn", "attitude", "commitment", "responsib", "team", "skills"],
  },
  {
    text: "What are your greatest strengths?",
    answer:
      "My greatest strengths include communication, time management, adaptability and attention to detail. I am also a quick learner and can work independently or as part of a team. I always try to complete assigned tasks accurately and within the required deadlines.",
    tip: "Name a few strengths and back at least one up with a short example.",
    style: "general",
    keywords: ["communication", "time management", "adaptab", "detail", "quick learner", "team", "deadline", "organised"],
  },
  {
    text: "What is your biggest weakness?",
    answer:
      "Sometimes I spend too much time checking my work because I want to make sure everything is correct. However, I am learning to balance attention to detail with efficiency by prioritising tasks and managing my time better.",
    tip: "Mention a genuine weakness and explain how you are improving it.",
    style: "general",
    keywords: ["improv", "learning", "working on", "better", "manage", "balance"],
  },
  {
    text: "Why should we employ you when you don't have much experience?",
    answer:
      "I understand that I may not have the same level of experience as other candidates, but I believe I have the right attitude and willingness to learn. I am adaptable, committed and open to guidance. I am confident that with proper training and an opportunity, I can develop into a productive employee.",
    tip: "Don't apologise for being junior. Focus on attitude, willingness to learn and what you already bring.",
    style: "general",
    keywords: ["attitude", "willing", "learn", "adaptable", "committed", "training", "guidance", "opportunity"],
  },
  {
    text: "Where do you see yourself in five years?",
    answer:
      "In five years, I see myself as an experienced professional who has developed strong skills in my chosen career. I would like to have taken on more responsibilities, contributed to organisational success and continued growing professionally.",
    tip: "Show ambition that fits the company, such as growing into a specialist or more senior role.",
    style: "general",
    keywords: ["experience", "skills", "responsib", "grow", "career", "contribut", "develop"],
  },
  {
    text: "How do you handle pressure?",
    answer:
      "I handle pressure by remaining calm, organising my responsibilities and prioritising urgent tasks. I focus on finding solutions rather than becoming overwhelmed. If I need assistance, I communicate with my supervisor to ensure that the work is completed correctly.",
    tip: "Describe what you actually do under pressure, ideally with a short example.",
    style: "general",
    keywords: ["calm", "prioriti", "organis", "plan", "solution", "communicat", "supervisor", "deadline"],
  },
  {
    text: "Are you comfortable working in a team?",
    answer:
      "Yes, I enjoy working with others because teamwork allows people to share ideas, learn from one another and achieve common goals. I respect different opinions and understand the importance of communication and cooperation.",
    tip: "Say yes, then give an example of a team you were part of and your role in it.",
    style: "general",
    keywords: ["team", "share", "ideas", "respect", "communicat", "cooperat", "goal", "together"],
  },
  {
    text: "How do you handle criticism?",
    answer:
      "I view constructive criticism as an opportunity to improve. I listen carefully, ask questions where necessary and apply the feedback to my work. I believe being open to feedback is important for professional development.",
    tip: "Show that you stay calm, listen, and use the feedback to improve.",
    style: "general",
    keywords: ["constructive", "improve", "listen", "feedback", "learn", "apply", "open"],
  },
  {
    text: "What motivates you?",
    answer:
      "I am motivated by opportunities to learn new things, achieve goals and see the results of my efforts. I also find motivation in being part of a team where everyone works towards a common objective.",
    tip: "Choose motivators that fit the job, such as learning, helping customers or reaching targets.",
    style: "general",
    keywords: ["learn", "goal", "achiev", "results", "team", "grow", "help"],
  },
  {
    text: "What do you know about this position?",
    answer:
      "From my understanding, this position involves [mention the main responsibilities]. It requires someone who is organised, responsible and able to communicate effectively. I believe my skills and willingness to learn would allow me to develop successfully in this role.",
    tip: "Read the job description before the interview and mention two or three of the main duties.",
    style: "general",
    keywords: ["responsib", "involves", "duties", "requires", "organised", "communicat", "role", "skills"],
  },
  {
    text: "How would you handle a difficult customer or colleague?",
    answer:
      "I would remain professional, listen carefully to understand the problem and avoid reacting emotionally. I would try to find a reasonable solution and, if necessary, involve my supervisor to ensure the matter is handled appropriately.",
    tip: "Stay professional: listen first, look for a solution, and escalate only when needed.",
    style: "general",
    keywords: ["professional", "listen", "calm", "understand", "solution", "supervisor", "respect"],
  },
  {
    text: "What would you do if you were given a task you didn't know how to complete?",
    answer:
      "I would first review the instructions and try to understand what is required. If I still needed assistance, I would approach my supervisor or an experienced colleague for guidance. I believe it is better to ask questions and complete a task correctly than to make unnecessary mistakes.",
    tip: "Show that you try first, then ask for help rather than guessing.",
    style: "general",
    keywords: ["instructions", "research", "understand", "ask", "supervisor", "colleague", "guidance", "help"],
  },
  {
    text: "Are you willing to learn new skills?",
    answer:
      "Absolutely. I believe continuous learning is important, especially at the beginning of my career. I am open to training, new responsibilities and learning new systems or processes that will help me perform better.",
    tip: "Say yes with energy, and mention something you have taught yourself recently.",
    style: "general",
    keywords: ["yes", "absolutely", "learn", "training", "open", "new", "course", "systems"],
  },
  {
    text: "How do you prioritise your work?",
    answer:
      "I begin by identifying the most urgent and important tasks. I organise my responsibilities according to deadlines and business priorities. I also monitor my progress to ensure that everything is completed on time.",
    tip: "Explain your method, for example deadlines first, then importance, and how you track progress.",
    style: "general",
    keywords: ["urgent", "important", "deadline", "list", "plan", "schedule", "organis", "progress"],
  },
  {
    text: "Tell us about a challenge you have faced and how you handled it.",
    answer:
      "During my studies, I once had to manage several assignments with overlapping deadlines. I created a schedule, divided the work into smaller tasks and focused on completing each one according to priority. This helped me meet my deadlines and taught me the importance of planning.",
    tip: "Use the STAR method: situation, task, the action you took, and the result.",
    style: "story",
  },
  {
    text: "What are your salary expectations?",
    answer:
      "I am open to discussing a salary that is in line with the responsibilities of the position, the company's salary structure and the market rate. My priority is finding an opportunity where I can contribute, gain experience and grow professionally.",
    tip: "Research the market rate first. Stay open, or give a realistic range.",
    style: "brief",
    keywords: ["open", "market", "negotiable", "range", "structure", "responsib", "rand"],
  },
  {
    text: "When would you be available to start?",
    answer:
      "I am available to start [immediately / after serving my notice period / on an agreed date]. I am happy to discuss the company's preferred starting date.",
    tip: "Be clear and honest about your notice period or start date.",
    style: "brief",
    keywords: ["immediately", "notice", "available", "start", "date", "week", "month"],
  },
  {
    text: "Do you have any questions for us?",
    answer:
      "Yes, thank you. I would like to understand more about the role, the team I would be working with and the opportunities available for professional development.",
    tip: "Always ask two or three questions. See the list of questions to ask the interviewer in the junior interview guide.",
    style: "brief",
    keywords: ["yes", "team", "training", "typical day", "growth", "development", "next steps", "measured", "challenges"],
  },
];

export const COACHING_LEVELS: Record<CoachingLevel, { label: string; years: string; questions: CoachingQuestion[]; perInterview: number }> = {
  junior: {
    label: "Junior",
    years: "1–3 years",
    questions: JUNIOR_QUESTIONS,
    perInterview: 10,
  },
  mid: {
    label: "Intermediate",
    years: "3–5 years",
    perInterview: 6,
    questions: [
      { text: "Walk me through your career so far and the experience most relevant to this role.", tip: "Focus on the two or three roles or projects that best match the job." },
      { text: "Tell me about a project you owned from start to finish. What was the outcome?", tip: "Give numbers where you can: time saved, revenue, customers served, or quality improved." },
      { text: "Describe a disagreement with a colleague or manager. How did you resolve it?", tip: "Stay respectful, show that you listened, and explain the compromise or decision you reached." },
      { text: "How have you helped or guided a less experienced team member?", tip: "Give a specific example of coaching and how that person improved." },
      { text: "Tell me about a time you had to learn something new quickly to get the job done.", tip: "Explain how you learned it and how quickly you were productive." },
      { text: "What would you want to achieve in your first ninety days with us?", tip: "Mention learning the team, delivering an early win, and setting longer-term goals." },
    ],
  },
  senior: {
    label: "Senior",
    years: "More than 5 years",
    perInterview: 6,
    questions: [
      { text: "Give me an overview of your career and the leadership experience you bring.", tip: "Highlight the scope you managed: team size, budget, clients, or regions." },
      { text: "Describe a strategic decision you made that changed the direction of your team or business. What was the result?", tip: "Explain the options you weighed, why you chose one, and the measurable outcome." },
      { text: "Tell me about a time you led a team through a difficult change.", tip: "Cover how you communicated, handled resistance, and kept people motivated." },
      { text: "How do you develop people and build a strong team?", tip: "Give examples of people you hired or developed and where they are now." },
      { text: "Describe a failure in your career. What did you learn from it?", tip: "Be honest about the failure and specific about what you changed afterwards." },
      { text: "How would you measure your success in this role after one year?", tip: "Name clear measures such as targets, retention, or delivery dates, and how you would report on them." },
    ],
  },
};

export function isCoachingLevel(value: string): value is CoachingLevel {
  return value === "junior" || value === "mid" || value === "senior";
}

export function pickQuestions(level: CoachingLevel) {
  const { questions, perInterview } = COACHING_LEVELS[level];
  const all = questions.map((_, index) => index);
  if (perInterview >= questions.length) return all;
  const first = 0;
  const last = questions.length - 1;
  const middle = all.slice(1, -1);
  for (let i = middle.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [middle[i], middle[j]] = [middle[j], middle[i]];
  }
  return [first, ...middle.slice(0, perInterview - 2).sort((a, b) => a - b), last];
}

export function sessionQuestions(level: CoachingLevel, stored: string | null) {
  const { questions } = COACHING_LEVELS[level];
  let indices: number[] = [];
  try {
    indices = JSON.parse(stored || "[]");
  } catch {
    indices = [];
  }
  const valid = Array.isArray(indices) ? indices.filter((index) => Number.isInteger(index) && index >= 0 && index < questions.length) : [];
  return (valid.length ? valid : questions.map((_, index) => index)).map((index) => questions[index]);
}

function greeting(now = new Date()) {
  const hour = Number(new Intl.DateTimeFormat("en-ZA", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Johannesburg" }).format(now));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export function positionPhrase(position: string | null | undefined) {
  const clean = (position || "").trim();
  return clean ? `the ${clean} position` : "your next position";
}

const QUESTION_LEADS = ["Let us move on.", "Here is my next question.", "Alright.", "Thank you. Next question.", "Let us continue."];

export function questionLine(question: CoachingQuestion, index: number, total: number) {
  if (index === 0) return `Let us begin with a question you will hear in almost every interview. ${question.text}`;
  if (index === total - 1) return `And my final question for you. ${question.text}`;
  return `${QUESTION_LEADS[(index - 1) % QUESTION_LEADS.length]} ${question.text}`;
}

/** Spoken lines in order: greeting and introduction, each question, then the closing. */
export function coachingScript(level: CoachingLevel, firstName: string, questions: CoachingQuestion[], position?: string | null) {
  const { label } = COACHING_LEVELS[level];
  const role = positionPhrase(position);
  return [
    `${greeting()}, ${firstName}, and welcome to Talent Crafters. My name is Sam, and I am an interview coach here. Today I will be preparing you for your interview for ${role}. I will ask you ${questions.length} questions, the way a real interviewer would for a ${label.toLowerCase()} candidate. Answer naturally, as if we were sitting across the table from each other. If something is unclear, ask me. I will listen, answer you, and then give you a tip on how to handle the question. At the end you will receive a full report.`,
    ...questions.map((question, index) => questionLine(question, index, questions.length)),
    `Thank you, ${firstName}. That brings us to the end of the interview. You have done the right thing by practising for ${role}. Your full interview report is ready on your screen. If you would like help with your CV or your next interview, call the Talent Crafters office. I wish you all the best. Goodbye for now.`,
  ];
}

export const SAM_WARMUP = "Before we start, how are you feeling today? If you have a question, you can ask me.";

const WARMUP_REPLIES = {
  nervous: "Thank you for being honest. Feeling a little nervous is completely normal, and it shows that this matters to you. Take a deep breath. We will take it one question at a time.",
  good: "I am glad to hear that. Positive energy goes a long way in an interview.",
  other: "Thank you for sharing. Relax and be yourself. There are no trick questions today.",
} as const;

export type WarmupKey = keyof typeof WARMUP_REPLIES;

export function isWarmupKey(value: string): value is WarmupKey {
  return Object.prototype.hasOwnProperty.call(WARMUP_REPLIES, value);
}

export function warmupKey(answer: string): WarmupKey {
  const lower = answer.toLowerCase();
  if (/nervous|anxious|scared|worried|stress|not (so )?(good|great|well)|tired|bad|afraid|shaking/.test(lower)) return "nervous";
  if (/good|great|fine|well|excited|ready|happy|okay|ok\b|confident|blessed|awesome/.test(lower)) return "good";
  return "other";
}

export function warmupReplyText(key: WarmupKey) {
  return WARMUP_REPLIES[key];
}

export type AnswerFeedback = { score: number; notes: string[] };

function keywordHits(lower: string, keywords: string[] = []) {
  return keywords.filter((word) => lower.includes(word)).length;
}

const EXAMPLE_PATTERN =
  /\b(for example|for instance|such as when|once|last (year|month|week)|when i|while i|during my|at my|in my (studies|last|previous|current|first|second|third|final|matric)|(our|my) (group|team|class) (project|assignment)|i was (working|studying|volunteering|asked|responsible))\b/;

export function reviewAnswer(answer: string, question?: CoachingQuestion): AnswerFeedback {
  const text = answer.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const lower = text.toLowerCase();
  const notes: string[] = [];
  const style = question?.style ?? "story";
  let score = 0;
  if (words === 0) return { score: 0, notes: ["No answer was recorded. Try this question again."] };

  if (style === "brief") {
    if (words < 8) notes.push("Give a little more than a one-word answer, in a full and polite sentence.");
    else score += 3;
    if (keywordHits(lower, question?.keywords) >= 1) score += 2;
    else notes.push("Compare your answer with the suggested answer below and cover the main point.");
    if (!notes.length) notes.push("Clear and professional answer.");
    return { score, notes };
  }

  if (style === "general") {
    if (words < 25) notes.push("This answer is quite short. Aim for around 40 to 120 words.");
    else if (words > 220) notes.push("This answer is long. Keep to the main points so the interviewer stays with you.");
    else score += 2;
    const hits = keywordHits(lower, question?.keywords);
    if (hits >= 2) score += 2;
    else if (hits === 1) {
      score += 1;
      notes.push("Cover a few more of the key points in the suggested answer below.");
    } else notes.push("Your answer misses the key points employers listen for. See the suggested answer below.");
    if (EXAMPLE_PATTERN.test(lower)) score += 1;
    else notes.push("Add a short example from your studies, work or volunteering.");
    if (!notes.length) notes.push("Strong answer: clear, relevant, and backed by an example.");
    return { score, notes };
  }

  if (words < 25) notes.push("This answer is quite short. Aim for around 60 to 150 words with a real example.");
  else if (words > 260) notes.push("This answer is long. Keep to the main points so the interviewer stays with you.");
  else score += 2;
  if (EXAMPLE_PATTERN.test(lower)) score += 1;
  else notes.push("Add a specific example from your own experience.");
  if (/\d|percent|%|\b(rand|r\d)/.test(lower)) score += 1;
  else notes.push("Where you can, add a number, such as how many people, how much time, or how much money.");
  if (/\b(result|outcome|achieved|improved|increased|reduced|saved|delivered|learned|learnt|helped me|taught me)\b/.test(lower)) score += 1;
  else notes.push("Finish with the result: what changed because of what you did.");
  if (!notes.length) notes.push("Strong answer: clear, specific, and focused on results.");
  return { score, notes };
}

export type SamTurn = { text: string; listenAgain: boolean };

const COACHING_ASK =
  /\b(what should i|how should i|how do i answer|how can i answer|can you repeat|say that again|please repeat|what do you mean|i don'?t understand|i do not understand|give me an example|can you help|what is this|are you (a )?(real|human|person|robot)|how many questions|how long)\b/i;

function wordCount(text: string) {
  const clean = text.trim();
  return clean ? clean.split(/\s+/).length : 0;
}

function heardPhrase(answer: string) {
  const clean = answer.replace(/\s+/g, " ").trim();
  const sentence = (clean.split(/(?<=[.!?])\s+/)[0] || clean).replace(/[.!?]+$/, "");
  const words = sentence.split(" ").filter(Boolean);
  const clipped = words.slice(0, 14).join(" ");
  return words.length > 14 ? `${clipped}…` : clipped;
}

function closingQuestion(question?: CoachingQuestion) {
  return /questions for us/i.test(question?.text || "");
}

/** True when the candidate is asking Sam something, rather than answering the interview question. */
export function candidateIsAsking(answer: string, question?: CoachingQuestion) {
  const text = answer.trim();
  if (!text) return false;
  const lower = text.toLowerCase();
  const words = wordCount(text);
  if (COACHING_ASK.test(lower)) return words <= 40;
  if (closingQuestion(question)) return false;
  if (/\?\s*$/.test(text) && words <= 28) return true;
  if (/\bhow are you\b/.test(lower) && words <= 12) return true;
  return /^(can you|could you|would you|do you|does|did you|is there|are you|should i|may i|what do you|what should i|how should i|how do i|why should i)\b/.test(lower) && words <= 18;
}

function employerAnswer(answer: string, position?: string | null) {
  const lower = answer.toLowerCase();
  const role = positionPhrase(position);
  const parts: string[] = [];
  if (/\b(typical day|day look|duties|responsib|what (will|would) i do)\b/.test(lower)) {
    parts.push(`A typical day in ${role} follows the main duties of the job, working with colleagues, and reporting to your supervisor.`);
  }
  if (/\b(team|colleague|who (will|would) i work|manager|supervisor)\b/.test(lower)) {
    parts.push(`For ${role}, you would work with a team and a supervisor you can ask for guidance.`);
  }
  if (/\b(train|training|learn|develop|growth|grow|course)\b/.test(lower)) {
    parts.push("There is usually training at the start, and room to learn as you gain experience.");
  }
  if (/\b(next step|hear back|when will i|feedback|outcome)\b/.test(lower)) {
    parts.push("After the interview, the employer usually reviews the candidates and contacts you about the next step.");
  }
  if (/\b(challenge|difficult|hardest)\b/.test(lower)) {
    parts.push("The early challenge is learning the role carefully and asking when you are unsure.");
  }
  if (/\b(salary|pay|paid|wage)\b/.test(lower)) {
    parts.push("Salary is best discussed once they are ready to make an offer. You can ask what the range is for the role.");
  }
  if (/\b(start|notice|when can i)\b/.test(lower)) {
    parts.push("They will usually tell you the preferred start date. Be honest about your notice period.");
  }
  if (/\b(remote|office|hybrid|where)\b/.test(lower)) {
    parts.push("Ask whether the role is in the office, hybrid, or remote, and where the team is based.");
  }
  if (!parts.length) {
    parts.push(`That is a fair question for ${role}. In the real interview, the employer will answer from how their team actually works.`);
  }
  return parts.slice(0, 2).join(" ");
}

function spokenSample(answer: string, firstName: string, position?: string | null) {
  const role = (position || "this field").trim();
  return answer
    .replace(/\[Full Name\]/gi, firstName)
    .replace(/\[Industry\/Field\]/gi, role)
    .replace(/\[mention the main responsibilities\]/gi, `the main duties of the ${role} role`)
    .replace(/\[[^\]]+\]/g, "the details that are true for you");
}

function answerCandidateQuestion(answer: string, firstName: string, question: CoachingQuestion | null, position?: string | null) {
  const lower = answer.toLowerCase();
  const role = positionPhrase(position);
  if (/\b(repeat|say that again|didn'?t (hear|catch)|pardon)\b/.test(lower) && question) {
    return `Of course, ${firstName}. The question is: ${question.text}`;
  }
  if (/\b(what do you mean|don'?t understand|do not understand|explain)\b/.test(lower) && question) {
    return `Good question, ${firstName}. When I ask, “${question.text.replace(/[.?!]+$/, "")}”, I want to hear how you would handle this in your own words. Here is a tip: ${question.tip}`;
  }
  if (/\b(example|sample|what should i say|how should i|how do i answer|how can i answer|help me)\b/.test(lower) && question) {
    const sample = question.answer ? ` One way to say it is: ${spokenSample(question.answer, firstName, position)}` : "";
    return `Take your time, ${firstName}. Here is how to handle this question: ${question.tip}${sample} Now try it in your own words.`;
  }
  if (/\b(how many questions|how long)\b/.test(lower)) {
    return "We will go one question at a time. There is no rush. Answer when you are ready.";
  }
  if (/\b(are you|real|human|robot|person)\b/.test(lower)) {
    return `I am Sam, your interview coach at Talent Crafters. I am here to listen and help you prepare for ${role}.`;
  }
  if (/\b(salary|pay)\b/.test(lower)) {
    return "I cannot give a salary figure in this practice. In the real interview, say you are open to a salary in line with the role and the market, or give a range you have researched.";
  }
  if (/\b(company|organisation|organization|who are you hiring)\b/.test(lower)) {
    return `In this practice I am standing in for the employer for ${role}. In the real interview, speak about the company you researched: what they do, and why it interests you.`;
  }
  if (question) {
    return `I heard your question. ${employerAnswer(answer, position)} If you were asking how to answer, ${question.tip} Ask me again if you need to, or go ahead and answer the question.`;
  }
  return `I heard you, ${firstName}. This practice is to prepare you for ${role}. Ask me anything that is unclear, and I will answer.`;
}

function tipAfterAnswer(answer: string, question: CoachingQuestion, position?: string | null) {
  const review = reviewAnswer(answer, question);
  const role = positionPhrase(position);
  const improve = review.notes.find((note) => !/^Strong|^Clear and professional/.test(note));
  if (!improve) return `Here is a tip to keep: ${question.tip}`;
  return `Here is a tip for ${role}: ${question.tip} ${improve}`;
}

function acknowledgeAnswer(answer: string, firstName: string) {
  const phrase = heardPhrase(answer);
  if (!phrase) return `Thank you, ${firstName}. I heard you.`;
  return `Thank you, ${firstName}. I heard you. You said, “${phrase}.”`;
}

export function samTurnReply(
  answer: string,
  firstName: string,
  question: CoachingQuestion | null,
  position?: string | null,
  warmup = false,
): SamTurn {
  const text = answer.trim();
  if (warmup) {
    if (!text) return { text: `That is alright, ${firstName}. We can begin when you are ready.`, listenAgain: false };
    if (/\bhow are you\b/i.test(text) && !/\b(good|great|fine|well|nervous|okay|ok)\b/i.test(text)) {
      return { text: `I am well, thank you for asking, ${firstName}. And how are you feeling today?`, listenAgain: true };
    }
    if (candidateIsAsking(text) || COACHING_ASK.test(text)) {
      return { text: answerCandidateQuestion(text, firstName, question, position), listenAgain: true };
    }
    let reply: string = warmupReplyText(warmupKey(text));
    if (/\bhow are you\b/i.test(text)) reply = `I am well, thank you for asking. ${reply}`;
    const phrase = heardPhrase(text);
    return { text: `Thank you for telling me. You said, “${phrase}.” ${reply}`, listenAgain: false };
  }

  if (!question) return { text: `Thank you, ${firstName}.`, listenAgain: false };

  if (!text) {
    return {
      text: `I did not catch an answer that time, and that is okay. Take a breath. Here is a tip for this question: ${question.tip} Your suggested answer will also be in the report.`,
      listenAgain: false,
    };
  }

  if (/\b(i don'?t know|i do not know|not sure|no idea)\b/i.test(text) && wordCount(text) <= 12) {
    return {
      text: `That is alright, ${firstName}. Many people freeze on this question. Here is how to handle it: ${question.tip} When you are ready, try the question again in your own words.`,
      listenAgain: true,
    };
  }

  if (candidateIsAsking(text, question)) {
    return { text: answerCandidateQuestion(text, firstName, question, position), listenAgain: true };
  }

  if (closingQuestion(question)) {
    const declined = /\b(no|nothing|none|no questions)\b/i.test(text) && !/\?/.test(text) && wordCount(text) <= 16;
    if (declined) {
      return {
        text: `Thank you, ${firstName}. You said you have no questions. In a real interview, that can sound as if you are not interested. Here is a tip: ${question.tip}`,
        listenAgain: false,
      };
    }
    return {
      text: `Thank you for asking, ${firstName}. ${employerAnswer(text, position)} Here is a tip: ${question.tip}`,
      listenAgain: false,
    };
  }

  return {
    text: `${acknowledgeAnswer(text, firstName)} ${tipAfterAnswer(text, question, position)}`,
    listenAgain: false,
  };
}

export const SAM_NUDGE = "Take your time, {name}. There is no rush. I am listening.";
