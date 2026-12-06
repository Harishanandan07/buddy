// Every Buddy in one place. Each live tool is served from this same site:
// Bunk, Bell and Letter Buddy are built into public/<slug>/ (npm run apps),
// Viva Buddy is part of this app at /viva.

export const LIVE = [
  {
    slug: 'bunk',
    name: 'Bunk Buddy',
    mascot: 'doge',
    animal: 'A shiba in sunglasses',
    job: 'Know how many classes you can skip.',
    pitch:
      'Type the classes you attended and the total so far. Bunk Buddy tells you how many you can safely skip, or how many you must attend to get back to 75%.',
    tint: '#dff2e3',
    accent: '#7cc98d',
    onAccent: '#20231f',
    url: '/bunk/',
    features: [
      'Shows how many classes you can skip, or how many you need to attend',
      'Works with any attendance rule, not just 75%',
      'One tap after each class: "I attended" or "I skipped", with undo',
      'The shiba reacts: shades on when you are safe, sweating when you are not',
    ],
    steps: ['Enter classes attended and total classes', 'Pick the attendance your college needs', 'Read your answer, and tap after every class'],
  },
  {
    slug: 'bell',
    name: 'Bell Buddy',
    mascot: 'capy',
    animal: 'A capybara with a yuzu',
    job: 'See your next class and every free period.',
    pitch:
      'Add your timetable once. Bell Buddy shows what is on right now, how long until the next class, and where your free periods are today.',
    tint: '#cdeae5',
    accent: '#4fb6aa',
    onAccent: '#20231f',
    url: '/bell/',
    features: [
      'Live countdown to your next class',
      'Free periods worked out for you, ignoring short walking gaps',
      'A full timeline for today, Monday to Saturday',
      'The capybara relaxes in free periods and drops its yuzu when you are late',
    ],
    steps: ['Add your classes for each day', 'Open it any time you wonder what is next', 'Plan your free periods'],
  },
  {
    slug: 'letter',
    name: 'Letter Buddy',
    mascot: 'pigeon',
    animal: 'A carrier pigeon',
    job: 'Formal college letters, ready in a minute.',
    pitch:
      'Pick a letter, fill in a few details, and get a properly formatted letter for your advisor, HOD or principal. No AI, just good templates.',
    tint: '#e6e3f1',
    accent: '#d63c30',
    onAccent: '#ffffff',
    url: '/letter/',
    features: [
      'Leave, medical leave, On Duty, ID card, complaint and bonafide letters',
      'The standard From, To, Subject format colleges expect',
      'Copy it, share it to WhatsApp, or print it as a PDF',
      'Your details are remembered, so the next letter takes seconds',
    ],
    steps: ['Pick the kind of letter', 'Fill in the yellow blanks', 'Copy, share or print'],
  },
  {
    slug: 'viva',
    name: 'Viva Buddy',
    mascot: 'parrot',
    animal: 'A cockatiel called Polly',
    job: 'Practise your lab viva before the real one.',
    pitch:
      'Polly asks the questions your examiner is likely to ask, one at a time, grades every answer and shows you what to fix. Upload your lab manual and it asks from that.',
    tint: '#fff4c2',
    accent: '#ff7a3a',
    onAccent: '#20231f',
    url: '/viva',
    features: [
      'Professor Mode: an AI mock viva with a grade and feedback for every answer',
      'Rapid Fire and Last Minute notes for 15 experiments, no AI needed',
      'Questions from your own lab manual PDF, and it says when something is missing',
      'Polly raises its crest when you get it right and flattens it when you struggle',
    ],
    steps: ['Pick your experiment or upload your manual', 'Answer Polly, out loud or typed', 'Read your report and revise the weak spots'],
  },
]

export const SOON = [
  { slug: 'grade', name: 'Grade Buddy', job: 'Work out your SGPA and CGPA, and what you need next semester.' },
  { slug: 'deadline', name: 'Deadline Buddy', job: 'Every assignment and record due date, in the order they hit.' },
  { slug: 'budget', name: 'Budget Buddy', job: 'Make the monthly allowance last till the end of the month.' },
  { slug: 'exam', name: 'Exam Buddy', job: 'Count down to each exam and split the portions into days.' },
  { slug: 'notes', name: 'Notes Buddy', job: 'Keep unit-wise notes and PDFs for each subject in one place.' },
  { slug: 'group', name: 'Group Buddy', job: 'Split group project work and see who has done their part.' },
].map((p) => ({ ...p, mascot: 'soon', soon: true }))

export const ALL = [...LIVE, ...SOON]
export const bySlug = (slug) => ALL.find((p) => p.slug === slug)
