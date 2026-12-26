// ============================================================================
// SINGLE SOURCE OF TRUTH FOR THE AARNA EVENTS PAGE
//
// HOW TO TOGGLE AN UPCOMING EVENT TO "LIVE":
//   Find the event in `upcomingEventsConfig` below and change:
//     isLive: false  -->  isLive: true
//   You can also edit `time`, `datePrimary`, `dateSecondary`, and `dateDisplay`
//   directly on that event object.
//
// HOW TO ADD A NEW COMPLETED (CONDUCTED) EVENT:
//   Append a new object to `conductedEventsData` below with `videoSrc`,
//   `posterSrc`, `images`, optional `pdfUrl`, `highlightedWords`, and `overview`.
//   The Events page renders every entry dynamically: Video plays first, then
//   automatically transitions into the auto-scrolling image gallery.
// ============================================================================

export const upcomingEventsConfig = [
  {
    id: 'anvaya-2k27',
    isLive: false, // <-- Boolean toggle: set to true when the event goes live
    liveLabel: 'LIVE NOW',
    datePrimary: '16–18',
    dateSecondary: 'FEB 2027',
    dateDisplay: '16–18 February 2027',
    time: '10:00 AM – 4:30 PM (Proposed)', // <-- Update event timings anytime
    venue: 'VBIT, Hyderabad, Telangana, India',
    format: 'Physical · 3 Days · 300 Participants (75 teams of 4)',
    accent: 'terracotta',
    title: 'ANVAYA 2K27',
    tagline: 'Think Global. Build Local. Brand Beyond Borders.',
    subtitle: 'Branding and Entrepreneurship Event · 3-Day Live Brand Challenge',
    note: 'All targets, proposed activities, partnerships and academic mappings are subject to institutional approval and finalisation.',
    highlightedWords: [
      'Branding & Entrepreneurship',
      '16–18 Feb 2027',
      'LEARN → BUILD → LAUNCH',
      'Shark Tank-Style Finals',
      '75 Teams of 4',
    ],
    pdfUrl: '/docs/ANVAYA_2K27_Overview.pdf',
    pdfFilename: 'ANVAYA_2K27_Overview.pdf',
    pdfLabel: 'Download Overview PDF',
    pdfPages: 7,
    registration: {
      isOpen: false, // <-- Flip to true to enable team registration on /events/anvaya-2k27/register
      idPrefix: 'ANV',
      teamSize: 4,
      feePerMember: 0, // <-- Set fee per member in INR (0 = free, skips QR/UTR payment step)
      qrImageUrl: '', // <-- Add UPI QR image path, e.g. '/images/anvaya-qr.png'
      whatsappLink: '', // <-- Shown to teams after approval & in acceptance email
      maxTeams: 75,
      allowedYears: ['2', '3', '4'],
      coordinators: [], // <-- e.g. [{ name: 'Coordinator', phone: '9000000000' }]
    },
    overview: {
      snapshot: [
        { label: 'Event Name', value: 'ANVAYA 2K27' },
        { label: 'Edition', value: 'First Edition' },
        { label: 'Dates', value: '16, 17 and 18 February 2027' },
        { label: 'Theme', value: 'Branding and Entrepreneurship' },
        { label: 'Duration', value: '3 Days (Physical)' },
        { label: 'Participants', value: '300 (Target), in 75 teams of 4, from 2nd, 3rd and 4th year' },
        { label: 'Organiser', value: 'AARNA, under Vignana Bharathi Institute of Technology (VBIT)' },
        { label: 'Venue', value: 'VBIT, Hyderabad, Telangana, India' },
        { label: 'Main Focus', value: 'Brand Creation and Business Development' },
        { label: 'Core Activity', value: 'Design, style, market and pitch a product brand' },
      ],
      introHeading: 'Event Introduction',
      introParagraphs: [
        'ANVAYA 2K27 is a three-day student-led branding and entrepreneurship event in which every team designs, styles, markets and pitches its own product brand.',
        'Organised by AARNA under VBIT, the event brings together students, entrepreneurs, designers, local businesses, marketing professionals and industry experts as speakers, judges and sponsors.',
        'Its unique approach is to let teams build a brand by hand: each team designs its own logo and stickers, buys packaging from a fixed virtual budget on the ANVAYA website, styles a real product with its own printed stickers, promotes it, and finally pitches it to judges.',
        'ANVAYA follows a complete brand-building journey, allowing participants to understand how an idea evolves into a market-ready business.',
      ],
      objectives: [
        'Promote practical branding and entrepreneurial skills.',
        'Provide visibility to local and emerging businesses.',
        'Encourage product innovation and creative thinking.',
        'Connect students with entrepreneurs and industry professionals.',
        'Develop marketing, sales and business management capabilities.',
        'Promote sustainable and responsible business practices.',
        'Create opportunities for emerging brands to grow.',
      ],
      stages: [
        {
          phase: 'Day 1 – 16 Feb',
          theme: 'LEARN',
          summary:
            'Expert branding briefing, logo and sticker design, packaging website opens, design lock-in.',
        },
        {
          phase: 'Day 2 – 17 Feb',
          theme: 'BUILD',
          summary:
            'Kit handout with printed stickers and base product, product styling, pitching masterclass, marketing sprint.',
        },
        {
          phase: 'Day 3 – 18 Feb',
          theme: 'LAUNCH',
          summary:
            'Parallel pitching, shortlist of 5–7 teams, Shark Tank-style finals, judges and audience voting, winners and music band concert.',
        },
      ],
      dayWiseSchedules: [
        {
          title: 'Day 1 – LEARN (16 February 2027)',
          rows: [
            { time: '10:00 AM – 10:30 AM', activity: 'Inauguration', details: 'Short opening ceremony and welcome; teams are seated.' },
            { time: '10:30 AM – 1:00 PM', activity: 'Speaker Session 1: Branding', details: 'An influencer or speaker explains how branding is done and how to create a product.' },
            { time: '1:00 PM – 2:00 PM', activity: 'Lunch Break', details: 'Break before the design work begins.' },
            { time: '2:00 PM – 4:30 PM', activity: 'Design Sprint', details: 'Teams design their logo, brand identity and stickers. The packaging website opens for budget-based purchases and sticker uploads.' },
            { time: '4:30 PM', activity: 'Design Lock-In', details: 'Hard deadline for sticker uploads and website orders so that stickers can be printed overnight.' },
          ],
        },
        {
          title: 'Day 2 – BUILD (17 February 2027)',
          rows: [
            { time: '10:00 AM – 10:45 AM', activity: 'Kit Handout', details: 'Each team receives its base product and printed stickers, collected in batches to avoid crowding.' },
            { time: '10:45 AM – 1:15 PM', activity: 'Product Styling / Ads Shoot', details: 'Teams style the product offline, pasting their product shoots and ads in places of their choice.' },
            { time: '1:15 PM – 2:15 PM', activity: 'Lunch Break', details: 'Break.' },
            { time: '2:15 PM – 3:15 PM', activity: 'Speaker Session 2: Pitching', details: 'An influencer or speaker teaches how to pitch a product and gain a market.' },
            { time: '3:15 PM – 4:45 PM', activity: 'Marketing Sprint', details: 'Teams create ads and other marketing material to promote the product.' },
            { time: '4:45 PM – 5:00 PM', activity: 'Wrap-Up', details: 'Short break. Pitch order and panel allocation are announced.' },
          ],
        },
        {
          title: 'Day 3 – LAUNCH (18 February 2027)',
          rows: [
            { time: '10:00 AM – 12:30 PM', activity: 'Parallel Pitching', details: 'About five judge panels run at the same time; every team pitches to a panel (about 9 minutes per team, including questions and changeover).' },
            { time: '12:30 PM – 1:00 PM', activity: 'Lunch Break', details: 'Finalists prepare for the stage.' },
            { time: '1:00 PM – 2:30 PM', activity: 'Shark Tank-Style Finals', details: 'Finalist teams pitch on stage to the jury while the audience watches.' },
            { time: '2:30 PM – 3:15 PM', activity: 'Live Band & Music', details: 'Instrumental skill, vocal control, rhythm, and how well the band plays together.' },
            { time: '3:15 PM – 3:30 PM', activity: 'Voting and Judging', details: 'Audience votes and judges finalise their scores.' },
            { time: '3:30 PM – 4:10 PM', activity: 'Winners and Prize Distribution', details: 'Winners announced.' },
          ],
        },
      ],
      signatureSteps: [
        { step: '01', label: 'Learn', text: 'Understand branding and product creation through the expert briefing.' },
        { step: '02', label: 'Create', text: 'Design the brand identity, logo and stickers.' },
        { step: '03', label: 'Build', text: 'Buy packaging within the virtual budget and style the product with printed stickers.' },
        { step: '04', label: 'Promote', text: 'Create ads and marketing campaigns.' },
        { step: '05', label: 'Pitch', text: 'Present the product to a judge panel.' },
        { step: '06', label: 'Finale', text: 'Shortlisted teams pitch on stage in a Shark Tank-style round.' },
      ],
      judgingCriteria: [
        { parameter: 'Brand Strategy and Identity', detail: 'Clear audience, positioning, brand story, logo and sticker design', weight: 20 },
        { parameter: 'Product Styling and Packaging', detail: 'Creative use of stickers and packaging, and how well they fit the brand', weight: 20 },
        { parameter: 'Marketing and Promotion', detail: 'Ads and marketing material, message and reach', weight: 20 },
        { parameter: 'Business Feasibility and Budget Use', detail: 'Sensible use of the virtual budget and a workable business idea', weight: 20 },
        { parameter: 'Pitch Delivery', detail: 'Clarity, confidence, teamwork and answers to questions', weight: 20 },
      ],
      finalWeightage: [
        { label: "Judges' score", weight: 60 },
        { label: 'Audience vote (live, 1 vote per audience member)', weight: 40 },
      ],
      signatureExperiences: [
        { title: 'Sticker-Styled Product', desc: 'Teams design their own stickers and paste them on a base product wherever they choose.' },
        { title: 'ANVAYA Website', desc: 'Teams upload sticker designs and buy packaging materials from a fixed virtual budget on one website.' },
        { title: 'Marketing Sprint', desc: 'Teams create ads and promotional material for their product.' },
        { title: 'Expert Sessions', desc: 'Two influencer or speaker sessions: branding briefing and pitching masterclass.' },
        { title: 'Parallel Pitch Panels', desc: 'About five judge panels evaluate all 75 teams at the same time.' },
        { title: 'Shark Tank-Style Finals', desc: '5 to 7 shortlisted teams pitch on stage.' },
        { title: 'Judges and Audience Voting', desc: 'Final result based on judges (60%) and audience (40%).' },
      ],
      responsibilities: [
        { team: 'VBIT Management', task: 'Institutional approval and oversight' },
        { team: 'AARNA Core Team', task: 'Overall coordination' },
        { team: 'Documentation', task: 'Letters, reports and evaluation' },
        { team: 'Production and Logistics', task: 'Quotations, procurement, kits and sticker printing' },
        { team: 'Technical', task: 'ANVAYA website (sticker upload and packaging)' },
        { team: 'SMP', task: 'Publicity and content' },
        { team: 'Hospitality', task: 'Guest, speaker and band coordination' },
        { team: 'External Relations', task: 'Industry, sponsor and speaker partnerships' },
      ],
      conclusion:
        'ANVAYA 2K27 aims to establish a practical platform for branding, entrepreneurship and business innovation. By combining expert sessions, product design, marketing challenges and a Shark Tank-style finale, the event gives participants the experience of building a brand from a blank sticker sheet to a pitch.',
    },
  },
  {
    id: 'e-summit',
    isLive: false, // <-- Boolean toggle: set to true when the event goes live
    liveLabel: 'LIVE NOW',
    datePrimary: 'MAR',
    dateSecondary: '2027',
    dateDisplay: 'March 2027',
    time: 'Schedule to be announced', // <-- Update event timings anytime
    venue: 'To be announced',
    format: 'Campus Event',
    accent: 'blue-muted',
    title: 'E-SUMMIT',
    tagline: 'Entrepreneurship summit details coming soon.',
    subtitle: 'March 2027',
    note: 'Venue, schedule, registration links, and event overview documents will be published here once announced.',
    highlightedWords: ['Upcoming', 'Entrepreneurship', 'Details Soon'],
    pdfUrl: '',
    pdfFilename: '',
    pdfLabel: '',
    pdfPages: 0,
    registration: {
      isOpen: false, // <-- Flip to true once E-SUMMIT registration opens
      idPrefix: 'ESM',
      teamSize: 3,
      feePerMember: 0,
      qrImageUrl: '',
      whatsappLink: '',
      allowedYears: ['1', '2', '3', '4'],
      coordinators: [],
    },
    overview: {
      snapshot: [
        { label: 'Event Name', value: 'E-SUMMIT' },
        { label: 'Date', value: 'March 2027' },
        { label: 'Venue', value: 'To be announced' },
        { label: 'Status', value: 'Planning — Documents & schedule pending' },
      ],
      introHeading: 'About E-SUMMIT',
      introParagraphs: [
        'Venue, schedule, speaker lineup, and registration links will be announced soon. Check back here or follow @aarna.vbit for live updates.',
      ],
    },
  },
];

// ============================================================================
// CONDUCTED (COMPLETED) EVENTS — ARRAY-DRIVEN
// Add a new completed event object to this array to automatically get a full
// Video-first → Auto-scrolling Image Gallery card + native Detail Overview view.
// ============================================================================
export const conductedEventsData = [
  {
    id: 'skill-quest',
    num: '01',
    status: 'CONDUCTED',
    title: 'Skill Quest',
    tagline: 'DESIGN | EDIT | CREATE | WIN',
    subtitle: 'In association with Department of Computer Science and Business Systems',
    dateDisplay: '6th February 2026',
    time: '10:00 AM – 4:00 PM',
    venue: 'Nalanda Auditorium, VBIT',
    organizer: 'Aarna Club, VBIT × Dept. of CSBS',
    audience: '2nd Year B.Tech Students · Team size 1–4',
    // Highlighted terms drawn from ignore/events/skill-quest/content.txt, page.html & official poster
    highlightedWords: [
      'Aarna Club, VBIT',
      'Dept. of CSBS',
      '6th February 2026',
      'Mr. K. Vivek Ram',
      'Saddle Point Technologies',
      'Media & Editing',
      'Design & Create',
      'Animations',
    ],
    videoSrc: '/events/skill-quest/skill-quest-highlight.mp4',
    posterSrc: '/events/skill-quest/skill-quest-poster.webp',
    images: [
      { src: '/events/skill-quest/sq-01-memento.webp', alt: 'Skill Quest stage memento presentation' },
      { src: '/events/skill-quest/sq-02-faculty-poster.webp', alt: 'Faculty group unveiling Skill Quest poster' },
      { src: '/events/skill-quest/sq-03-keynote.webp', alt: 'Mr. K. Vivek Ram keynote address at VBIT podium' },
      { src: '/events/skill-quest/sq-04-zones-address.webp', alt: 'Faculty address covering Skill Quest zones' },
      { src: '/events/skill-quest/sq-05-dignitaries.webp', alt: 'Dignitaries and faculty seated in the front row' },
      { src: '/events/skill-quest/sq-06-auditorium.webp', alt: 'Skill Quest participants across Nalanda Auditorium' },
      { src: '/events/skill-quest/sq-07-designing.webp', alt: 'Students designing on laptops during Skill Quest' },
      { src: '/events/skill-quest/sq-08-mentoring.webp', alt: 'Mentoring and team review session' },
      { src: '/events/skill-quest/sq-09-team-huddle.webp', alt: 'Student team huddle reviewing creative output' },
      { src: '/events/skill-quest/sq-10-hashbit.webp', alt: 'Team working on HashBit design challenge' },
      { src: '/events/skill-quest/sq-11-3d-modeling.webp', alt: 'Students working on 3D environment modeling' },
      { src: '/events/skill-quest/sq-12-mixamo.webp', alt: 'Mixamo 3D animation workstation' },
      { src: '/events/skill-quest/sq-13-second-place.webp', alt: 'Skill Quest second-place winners receiving awards' },
      { src: '/events/skill-quest/sq-14-first-place.webp', alt: 'Skill Quest first-place winners receiving awards' },
    ],
    pdfUrl: '',
    pdfFilename: '',
    pdfLabel: '',
    pdfPages: 0,
    overview: {
      snapshot: [
        { label: 'Event Name', value: 'Skill Quest' },
        { label: 'Tagline', value: 'DESIGN | EDIT | CREATE | WIN' },
        { label: 'Date', value: '6th February 2026' },
        { label: 'Time', value: '10:00 AM – 4:00 PM' },
        { label: 'Venue', value: 'Nalanda Auditorium, VBIT' },
        { label: 'Organised By', value: 'Aarna Club, VBIT, in association with Department of Computer Science and Business Systems' },
        { label: 'Guest Speaker', value: 'Mr. K. Vivek Ram, AI & ML / Head of Analytics, Saddle Point Technologies' },
        { label: 'Eligibility & Format', value: 'Open to 2nd Year students · Team size (1–4) · Bring your own laptops' },
      ],
      introHeading: 'About Skill Quest',
      introParagraphs: [
        'Skill Quest, an engaging and knowledge-driven event, was successfully organized by Aarna Club, VBIT, in association with the Department of Computer Science and Business Systems, on 6th February 2026.',
        'The session was led by Mr. K. Vivek Ram, AI & ML / Head of Analytics, Saddle Point Technologies, who shared valuable industry insights and practical perspectives with the participants.',
        'The event focused on enhancing technical skills, analytical thinking, and real-world problem-solving abilities. Students gained meaningful exposure to current industry trends, practical applications of AI & Analytics, and the importance of continuous learning in today’s dynamic technological landscape.',
        'The session inspired participants to sharpen their skills, explore new possibilities, and build confidence for future career opportunities.',
      ],
      tracks: [
        {
          name: 'Zone 1: Media & Editing',
          domain: 'Video & Post-Production',
          mechanics: 'Hands-on media production and editing challenge.',
          focus: 'Visual pacing, creative storytelling, and editing craft.',
        },
        {
          name: 'Zone 2: Design & Create',
          domain: 'Graphic & Brand Design',
          mechanics: 'Designing original creative deliverables on participants’ own laptops.',
          focus: 'Layout clarity, visual identity, and practical execution.',
        },
        {
          name: 'Zone 3: Animations',
          domain: '3D & Motion',
          mechanics: '3D environment modeling and animation workstations (including Mixamo workflows).',
          focus: 'Creativity, motion fundamentals, and technical fluency.',
        },
      ],
      guidelines: [
        'Open to 2nd year students',
        'Team size: 1–4 members',
        'Bring your own laptops',
      ],
      conclusion:
        'Skill Quest gave second-year students a hands-on platform to learn from industry leadership, sharpen technical and creative abilities across Media & Editing, Design & Create, and Animations, and leave with stronger confidence for future career opportunities.',
    },
  },
  {
    id: 'ishanya',
    num: '02',
    status: 'CONDUCTED',
    title: "Ishanya '26",
    tagline: 'Visualize. Create. Inspire.',
    subtitle: 'From Ideas to Deliverables · 300 Participants · Title Sponsor: BharathCloud',
    dateDisplay: '9th October 2026',
    time: '10:00 AM – 4:20 PM',
    venue: 'Nalanda Auditorium, VBIT',
    organizer: 'AARNA — Official Freelancing Club of VBIT (2026–2027)',
    audience: 'II, III & IV Year B.Tech Students · 300 Registered Participants',
    // Highlighted words directly from ignore/events/ishanya26/content.txt
    highlightedWords: [
      'Visualize. Create. Inspire.',
      'Designing',
      'Video Editing',
      'Marketing Automation',
      'Nalanda Auditorium, VBIT',
      '9th October 2026',
      '300 Participants',
      'BharathCloud',
    ],
    videoSrc: '/events/ishanya/ishanya-highlight.mp4',
    posterSrc: '/events/ishanya/ishanya-poster.webp',
    images: [
      { src: '/events/ishanya/ishanya-01-inaugural.webp', alt: "ISHANYA'26 inaugural lamp lighting ceremony" },
      { src: '/events/ishanya/ishanya-02-principal.webp', alt: 'Principal Dr. P. V. S. Srinivas addressing participants' },
      { src: '/events/ishanya/ishanya-03-dignitaries.webp', alt: "ISHANYA'26 dignitaries and guests on stage" },
      { src: '/events/ishanya/ishanya-04-bharathcloud.webp', alt: 'Participant working on BharathCloud creative brief' },
      { src: '/events/ishanya/ishanya-05-team-sprint.webp', alt: 'Team executing deliverables during Round 1' },
      { src: '/events/ishanya/ishanya-06-design-zone.webp', alt: 'Students collaborating in the Designing track' },
      { src: '/events/ishanya/ishanya-07-jury-review.webp', alt: 'Jury members reviewing student projects' },
      { src: '/events/ishanya/ishanya-08-goodies-handover.webp', alt: 'Distribution of goodies and event kits' },
      { src: '/events/ishanya/ishanya-09-winners.webp', alt: "ISHANYA'26 winners felicitation on stage" },
      { src: '/events/ishanya/ishanya-10-registration.webp', alt: 'Check-in and participant kit distribution desk' },
    ],
    pdfUrl: '/docs/ISHANYA_26_Report.pdf',
    pdfFilename: 'ISHANYA_26_Report.pdf',
    pdfLabel: 'Download Event Report PDF',
    pdfPages: 16,
    overview: {
      snapshot: [
        { label: 'Event Name', value: "ISHANYA '26" },
        { label: 'Theme & Tagline', value: 'Visualize, Create and Inspire — From Ideas to Deliverables' },
        { label: 'Organizing Body', value: 'AARNA — Official Freelancing Club of VBIT (Session 2026–2027)' },
        { label: 'Counselling Code', value: 'VBIT' },
        { label: 'Event Date', value: 'October 9th, 2026' },
        { label: 'Venue', value: 'Nalanda Auditorium, VBIT' },
        { label: 'Title Sponsor', value: 'BharathCloud' },
        { label: 'Target Audience', value: 'II, III, and IV Year B.Tech Students' },
        { label: 'Total Attendance', value: '300 Registered Participants' },
        { label: 'Tracks Executed', value: '3 Tracks (Designing, Video Editing / Media, AI & Marketing Automation)' },
        { label: 'Duration & Rounds', value: 'Full Day (10:00 AM – 04:20 PM) | 2 Progressive Rounds per Track' },
      ],
      introHeading: '1. Executive Overview & Philosophy',
      introParagraphs: [
        "ISHANYA '26, organized by AARNA Club, was a flagship, practical, student-focused creative and technology competition designed to simulate real-world freelance and client-based project environments. Held on 9th October 2026, the event brought together visual design, UI/UX, video editing, media production, artificial intelligence, and marketing automation onto a single platform.",
        "Rather than testing theoretical concepts, ISHANYA'26 challenged participants to analyze authentic client requirements, devise strategic solutions, and produce high-quality final deliverables within strict time constraints.",
      ],
      philosophyNote: {
        title: 'Meaning & Justification of the Name',
        body: 'Ishanya (ईशान्य) is a Sanskrit-origin term associated with the northeastern direction, carrying deep associations with a new direction, positive energy, and auspicious beginnings. This concept aligns with giving students a fresh direction to explore their creative and technical abilities through hands-on challenges.',
      },
      guests: ['Ambernath Hr', 'Sai Kiran', 'Pranisha', 'SS Krishna'],
      jury: ['Hansika', 'Ganesh Goud', 'Venkateswar', 'Dheeraj', 'BharathCloud Team'],
      leadership: [
        { designation: 'Principal, VBIT', name: 'Dr. P. V. S. Srinivas' },
        { designation: 'Assoc. Dean, STC', name: 'Dr. Rajesh Saturi' },
        { designation: 'Faculty Coordinator', name: 'Dr. K. Keerthana' },
      ],
      coreBoard: [
        { name: 'G. Prashanth', role: 'Executive Board — Chairperson', dept: 'CSB' },
        { name: 'V. Manish Chary', role: 'Executive Board — Vice Chairperson', dept: 'CSB' },
        { name: 'G. Karthikeya', role: 'Executive Board — Secretary', dept: 'CSB' },
      ],
      portfolioLeads: [
        { name: 'Yashaswini', role: 'Marketing Lead', dept: 'CSB' },
        { name: 'Sri Laxmi', role: 'Marketing Co-Lead', dept: 'CSD' },
        { name: 'D. Naveen Raj', role: 'Documentation Lead', dept: 'CSM' },
        { name: 'Deekshitha', role: 'Documentation Co-Lead', dept: 'CSD' },
        { name: 'D. Ravi Teja', role: 'Designing Lead', dept: 'CSB' },
        { name: 'E. Likkitha', role: 'Designing Co-Lead', dept: 'CSD' },
        { name: 'Dharma Vardhan', role: 'Designing Coordinator', dept: 'CSM' },
        { name: 'Varsha Priya', role: 'Hospitality Lead', dept: 'CSB' },
        { name: 'Kripa Patel', role: 'Hospitality Co-Lead', dept: 'CSD' },
        { name: 'Rutvika', role: 'Hospitality Coordinator', dept: 'CSD' },
        { name: 'K. Kruthi', role: 'Sponsorship Lead', dept: 'CSB' },
        { name: 'K. Jyothsna', role: 'Sponsorship Co-Lead', dept: 'CSD' },
        { name: 'E. Pawan', role: 'Production Lead', dept: 'CSB' },
        { name: 'R. Harshith', role: 'Production Co-Lead', dept: 'CSM' },
        { name: 'B. Shiva Sai', role: 'Technical Lead', dept: 'CSB' },
        { name: 'Naseer', role: 'Technical Co-Lead', dept: 'CSB' },
        { name: 'B. Rejoy', role: 'SMP (Social Media) Lead', dept: 'CSB' },
        { name: 'A. Kalyan', role: 'SMP (Social Media) Co-Lead', dept: 'CSB' },
      ],
      ocMembers: [
        { name: 'Shruti K.', team: 'Marketing OC', dept: 'CSE' },
        { name: 'Revathi A.', team: 'Marketing OC', dept: 'CSD' },
        { name: 'Sreemayi', team: 'Marketing OC', dept: 'IT' },
        { name: 'Amogh P.', team: 'Marketing OC', dept: 'CSE' },
        { name: 'Pallavi', team: 'Documentation OC', dept: 'IT' },
        { name: 'Sharanya B.', team: 'Documentation OC', dept: 'CSC' },
        { name: 'Abhinav', team: 'Documentation OC', dept: 'CSC' },
        { name: 'Darshan D.', team: 'Documentation OC', dept: 'CSB' },
        { name: 'Meghana', team: 'Designing OC', dept: 'CSD' },
        { name: 'Satwik E.', team: 'Designing OC', dept: 'CSC' },
        { name: 'Sai Jesvanth', team: 'Designing OC', dept: 'CSB' },
        { name: 'Rohan', team: 'Sponsorship OC', dept: 'CSB' },
        { name: 'Mithun', team: 'Sponsorship OC', dept: 'CSB' },
        { name: 'Navya Sahithi', team: 'Hospitality OC', dept: 'ECE' },
        { name: 'Anushka B.', team: 'Hospitality OC', dept: 'ECE' },
        { name: 'Harsha Teja', team: 'Hospitality OC', dept: 'CSM' },
        { name: 'Isaac Tony', team: 'SMP OC', dept: 'CSE' },
        { name: 'Sisera', team: 'SMP OC', dept: 'CSD' },
        { name: 'Deekshith', team: 'Production OC', dept: 'CSB' },
        { name: 'Ashwin', team: 'Production OC', dept: 'CSE' },
        { name: 'Amurtha Varshini', team: 'Technical OC', dept: 'CSE' },
        { name: 'Karthik M.', team: 'Technical OC', dept: 'CSM' },
        { name: 'Adhithya M.', team: 'Technical OC', dept: 'CSM' },
      ],
      tracks: [
        {
          name: 'Track 1: Designing',
          domain: 'Visual Communication & UI/UX',
          mechanics:
            'Round 1 (Brand Identity & UI/UX): Fictional client brief to build logo, visual identity, typography, and web/app interface landing pages. Round 2 (Mood Board Challenge): Interpret visual references to construct original, cohesive brand outputs without copying.',
          focus: 'Design Thinking, Visual Quality, Layout & Heuristics, Typography, Brand Alignment.',
        },
        {
          name: 'Track 2: Video Editing / Media',
          domain: 'Visual Storytelling & Post-Production',
          mechanics:
            'Round 1 (Brand Video Editing): Short-form promo/social media content creation from raw assets under strict deadlines. Round 2 (Provided Footage Challenge): Uniform set of raw footage given to all participants to edit stories, transitions, and sync audio.',
          focus: 'Storytelling, Editing Pacing, Audio Synchronization, Motion Graphics, Visual Impact.',
        },
        {
          name: 'Track 3: AI & Marketing Automation',
          domain: 'AI Workflows & Business Solutions',
          mechanics:
            'Round 1 (Workflow Architect): Map client business problems to automation plans, trigger-action logic, and low-code integrations. Round 2 (Automation Sprint): Build functional no-code/low-code prototypes (Make/Zapier/AI APIs) with live jury demonstrations.',
          focus: 'Business Logic, Tool Selection, Live Automation Execution, Client Pitching.',
        },
      ],
      dayWiseSchedules: [
        {
          title: 'Event Day Schedule (9th October 2026)',
          rows: [
            { time: '10:00 AM – 10:15 AM', activity: 'Inaugural Ceremony', details: "Lamp lighting, welcome address, dignitary remarks, official opening of ISHANYA '26." },
            { time: '10:15 AM – 10:30 AM', activity: 'Registration & Setup Check', details: 'Participant attendance confirmation, workstation seating, system configuration check.' },
            { time: '10:30 AM – 10:45 AM', activity: 'General & Track Briefing', details: 'Rules, track instructions, problem statement release, submission guidelines briefing.' },
            { time: '10:45 AM – 01:00 PM', activity: 'Round 1 Execution', details: '2 hour 15 minute intensive execution phase across all 3 competition tracks.' },
            { time: '01:00 PM – 01:45 PM', activity: 'Lunch Break & Jury Review', details: 'Participant lunch break; Round 1 jury evaluation and result compilation.' },
            { time: '01:45 PM – 03:30 PM', activity: 'Round 2 Final Challenge', details: 'Advanced challenge execution and live interactive jury defense demonstrations.' },
            { time: '03:30 PM – 04:00 PM', activity: 'Jury Final Review', details: 'Final deliberation, mark consolidation, and winner selection across tracks.' },
            { time: '04:00 PM – 04:20 PM', activity: 'Valedictory & Goodies Session', details: 'Distribution of trophies, goodies kits, certificates, participant feedback, vote of thanks.' },
          ],
        },
      ],
      poMapping: [
        { code: 'PO1: Engineering Knowledge', desc: 'Apply knowledge of engineering fundamentals to complex problems.', level: 'Moderate (2)', justification: 'Applied technical heuristics, workflow logic, and digital system architectures to client briefs.' },
        { code: 'PO3: Design/Development of Solutions', desc: 'Design solutions for complex engineering problems and system components.', level: 'Substantial (3)', justification: 'Designed functional UI/UX interfaces, video narratives, and end-to-end automated business pipelines.' },
        { code: 'PO5: Modern Tool Usage', desc: 'Create, select, and apply appropriate techniques and modern IT tools.', level: 'Substantial (3)', justification: 'Hands-on usage of Figma, Premiere Pro/DaVinci, Zapier/Make, and Generative AI API workflows.' },
        { code: 'PO9: Individual and Team Work', desc: 'Function effectively as an individual and as a member in diverse teams.', level: 'Substantial (3)', justification: 'Managed rapid sprint deadlines both individually and collaboratively under high-pressure scenarios.' },
        { code: 'PO10: Communication', desc: 'Communicate effectively on complex engineering/design activities.', level: 'Substantial (3)', justification: 'Pitching, explaining visual choices, and defending technical workflow logic to expert juries.' },
        { code: 'PO11: Project Management', desc: 'Demonstrate knowledge of project and time management principles.', level: 'Substantial (3)', justification: 'Simulating real freelance constraints: resource optimization, strict deadlines, and client deliverables.' },
        { code: 'PO12: Life-long Learning', desc: 'Engage in independent and continuous learning in technological change.', level: 'Substantial (3)', justification: 'Exposure to modern freelancing trends, non-code automation, and rapid self-directed skill application.' },
        { code: 'PSO1: Application of Software Tools', desc: 'Capability to apply specialized software and tools for real-world solutions.', level: 'Substantial (3)', justification: 'Direct project execution using modern creative suites and digital automation software.' },
        { code: 'PSO2: Problem Solving & Automation', desc: 'Ability to build automated systems and media assets to solve business challenges.', level: 'Substantial (3)', justification: 'Focused creation of automated lead processing, customer response systems, and media workflows.' },
      ],
      goodies: [
        {
          pkg: 'Guest Honor Kit',
          audience: 'Keynote Speakers, Industry Experts & Judges',
          items: 'Premium customized leatherette planner diary, metal gel pen, official AARNA memento plaque, embroidered stole/shawl, event badge, wristband, and official carrying bag.',
        },
        {
          pkg: 'Faculty & Staff Kit',
          audience: 'Institutional Dignitaries & Faculty Coordinators',
          items: 'Stainless steel eco-friendly bottle, hardbound cork notebook, metal pen, custom printed "BADAL" utility pouch, event badge, wristband, and customized canvas tote bag.',
        },
        {
          pkg: 'Participant Starter Kit',
          audience: 'Student Participants across II, III, IV Years',
          items: 'Official AARNA kit bag, participant notebook, custom pen, stationery set, "BADAL" keychain, event badge, wristband, snack refreshment pack, and Certificates of Participation/Appreciation.',
        },
      ],
      goodiesPhotos: [
        { src: '/events/ishanya/goodies-guest-kit.webp', alt: "ISHANYA'26 Guest Honor Kit" },
        { src: '/events/ishanya/goodies-participant-kit.webp', alt: "ISHANYA'26 Participant Starter Kit & Certificates" },
      ],
      feedback: [
        {
          question: "How would you rate your overall experience with ISHANYA'26?",
          bars: [
            { label: '5 — Excellent', pct: 87, color: '#1B49A8' },
            { label: '4 — Very good', pct: 6, color: '#E03E2D' },
            { label: '3 — Good', pct: 3, color: '#D4962A' },
            { label: '2 — Fair', pct: 3, color: '#0F9D72' },
            { label: '1 — Poor', pct: 1, color: '#7C3AED' },
          ],
        },
        {
          question: "How would you rate the Organizing Committee of ISHANYA'26 of Aarna?",
          bars: [
            { label: '5 — Excellent', pct: 75, color: '#1B49A8' },
            { label: '4 — Very Good', pct: 17, color: '#E03E2D' },
            { label: '3 — Good', pct: 3, color: '#D4962A' },
            { label: '2 — Fair', pct: 5, color: '#0F9D72' },
          ],
        },
        {
          question: "How will your experience at ISHANYA'26 contribute to your future career goals?",
          bars: [
            { label: 'Improved my creative and technical skills', pct: 50, color: '#1B49A8' },
            { label: 'Helped me discover new interests', pct: 30, color: '#7C3AED' },
            { label: 'Enhanced my teamwork and collaboration', pct: 10, color: '#E03E2D' },
            { label: 'Inspired me to explore new opportunities', pct: 10, color: '#0F9D72' },
          ],
        },
      ],
      conclusion:
        "ISHANYA '26 successfully served as an innovative platform bridging academic engineering education with real-world freelancing and digital consulting skills. Through its multi-track approach, hands-on client briefs, time-bound challenges, and comprehensive participant kits, the event delivered an immersive experience that cultivated design thinking, media proficiency, and modern AI workflow execution among all 300 participants.",
    },
  },
];

export const totalConfirmedEvents =
  upcomingEventsConfig.length + conductedEventsData.length;

export const eventsFilterOptions = [
  { id: 'all', label: `All · ${String(totalConfirmedEvents).padStart(2, '0')}` },
  { id: 'upcoming', label: `Upcoming · ${String(upcomingEventsConfig.length).padStart(2, '0')}` },
  { id: 'conducted', label: `Conducted · ${String(conductedEventsData.length).padStart(2, '0')}` },
];

export function getEventById(id) {
  if (!id) return null;
  const up = upcomingEventsConfig.find((e) => e.id === id);
  if (up) return { ...up, category: 'upcoming' };
  const done = conductedEventsData.find((e) => e.id === id);
  if (done) return { ...done, category: 'conducted' };
  return null;
}

export function getDefaultRegisterEvent() {
  const open = upcomingEventsConfig.find((e) => e.registration?.isOpen);
  if (open) return { ...open, category: 'upcoming' };
  const fallback = upcomingEventsConfig.find((e) => e.registration) || upcomingEventsConfig[0];
  return fallback ? { ...fallback, category: 'upcoming' } : null;
}
