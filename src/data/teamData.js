// Original member photos served from public/present_ternure26-27/.
// src/data/aarnaData.js and all other pages remain untouched.
const tenurePhoto = (filename) => `/present_ternure26-27/${encodeURIComponent(filename)}`;

const memberSlot = (seqId, name, role, filename, bio, legacyPhotoKey = null) => ({
  id: seqId,
  name,
  role,
  photoUrl: filename ? tenurePhoto(filename) : '',
  bio,
  legacyPhotoKey,
});

// 10 Sections • 45 Members Total (#001 – #045)
// Headcounts: 1 + 3 + 5 + 6 + 6 + 4 + 4 + 6 + 6 + 4 = 45
// Empty filename renders the clean silhouette frame until the photo is added.
export const teamSectionsData = [
  {
    id: 'faculty',
    num: '00',
    eyebrow: '00 // CLUB ADVISOR',
    title: 'Faculty Coordinator',
    filterLabel: 'Faculty Coordinator',
    subtitle: '',
    rightLinkLabel: 'FACULTY',
    rightLinkType: 'faculty',
    portfolioId: null,
    singleCentered: true,
    members: [
      memberSlot(
        'MEMBER #001',
        'Dr. K. Keerthana',
        'Faculty Coordinator',
        'K. Keerthana - Faculty Coordinator.webp',
        'Guides AARNA’s vision, campus initiatives, and student-led creative studio mentorship.'
      ),
    ],
  },
  {
    id: 'core',
    num: '01',
    eyebrow: '01 // CLUB LEADERSHIP',
    title: 'Core Team',
    filterLabel: 'Core Team',
    subtitle: '3 members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: 'core',
    members: [
      memberSlot(
        'MEMBER #002',
        'G Prashanth',
        'Chairperson',
        'G. Prashanth - Chair Person.webp',
        'Leads AARNA’s overall vision, cross-wing collaboration, and studio culture.',
        'id-photo-core-lead'
      ),
      memberSlot(
        'MEMBER #003',
        'V Manish Chary',
        'Vice Chairperson',
        'manish chary- vice chair.webp',
        'Drives club operations, onboarding, and wing-wide creative initiatives.',
        'id-photo-core-colead'
      ),
      memberSlot(
        'MEMBER #004',
        'G Karthikeya',
        'Secretary',
        'Karthikeya-secretary.webp',
        'Secretary in the Core Team.'
      ),
    ],
  },
  {
    id: 'technical',
    num: '02',
    eyebrow: '02 // PORTFOLIO WING',
    title: 'Technical Team',
    filterLabel: 'Technical',
    subtitle: '1 Lead, 1 Co-Lead, 3 OC Members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: 'technical',
    members: [
      memberSlot(
        'MEMBER #005',
        'B Shiva Sai',
        'Technical Lead',
        'Shiva sai- Technical Lead.webp',
        'Leads web applications, studio tools, and technical mentoring across AARNA.',
        'id-photo-technical-lead'
      ),
      memberSlot(
        'MEMBER #006',
        'Naseer',
        'Technical Co-Lead',
        'Naseer--colead Techinical.webp',
        'Supports frontend architecture, event portals, and developer workflows.',
        'id-photo-technical-colead'
      ),
      memberSlot(
        'MEMBER #007',
        'Adhithya M',
        'OC Member',
        'Adhithya-Technical.webp',
        'Organizing committee member in the Technical Team.'
      ),
      memberSlot(
        'MEMBER #008',
        'Amruthavarshini Veldi',
        'OC Member',
        'Amruthavarshini Veldi_Tech.webp',
        'Organizing committee member in the Technical Team.'
      ),
      memberSlot(
        'MEMBER #009',
        'Karthik M',
        'OC Member',
        'karthik-Technical.webp',
        'Organizing committee member in the Technical Team.'
      ),
    ],
  },
  {
    id: 'design',
    num: '03',
    eyebrow: '03 // PORTFOLIO WING',
    title: 'Designing Team',
    filterLabel: 'Designing',
    subtitle: '1 Lead, 1 Co-Lead, 4 OC Members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: 'design',
    members: [
      memberSlot(
        'MEMBER #010',
        'D Ravi Teja',
        'Designing Lead',
        'Ravi Teja Designing Lead.webp',
        'Leads visual direction, brand systems, and studio design initiatives.',
        'id-photo-design-lead'
      ),
      memberSlot(
        'MEMBER #011',
        'E Likkitha',
        'Designing Co-Lead',
        'likkitha Designing Co-Lead.webp',
        'Supports design critique, poster art direction, and wing coordination.',
        'id-photo-design-colead'
      ),
      memberSlot(
        'MEMBER #012',
        'Dharma Vardhan',
        'Designing Coordinator',
        'Dharma Vardhan-Designing coordinator.webp',
        'Coordinator in the Designing Team.'
      ),
      memberSlot(
        'MEMBER #013',
        'K. Meghana',
        'OC Member',
        'meghana designing oc.webp',
        'Organizing committee member in the Designing Team.'
      ),
      memberSlot(
        'MEMBER #014',
        'Sai Jesvanth',
        'OC Member',
        'SaiJesvanth-Designing.webp',
        'Organizing committee member in the Designing Team.'
      ),
      memberSlot(
        'MEMBER #015',
        'Sathwik E',
        'OC Member',
        'Sathwik_Design.webp',
        'Organizing committee member in the Designing Team.'
      ),
    ],
  },
  {
    id: 'documentation',
    num: '04',
    eyebrow: '04 // PORTFOLIO WING',
    title: 'Documentation Team',
    filterLabel: 'Documentation',
    subtitle: '1 Lead, 1 Co-Lead, 4 OC Members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: 'documentation',
    members: [
      memberSlot(
        'MEMBER #016',
        'D Naveen Raj',
        'Documentation Lead',
        'naveen-documentation lead.webp',
        'Leads AARNA’s project archives, sprint logs, and editorial documentation.',
        'id-photo-documentation-lead'
      ),
      memberSlot(
        'MEMBER #017',
        'Deekshitha',
        'Documentation Co-Lead',
        'Deekshitha - Documentation Co lead.webp',
        'Coordinates structured documentation workflows, notes, and club reports.',
        'id-photo-documentation-colead'
      ),
      memberSlot(
        'MEMBER #018',
        'Darshan D',
        'OC Member',
        'Darshan-Documentation.webp',
        'Organizing committee member in the Documentation Team.'
      ),
      memberSlot(
        'MEMBER #019',
        'J. Abhinav',
        'OC Member',
        'J_Abhinav-Documentation.webp',
        'Organizing committee member in the Documentation Team.'
      ),
      memberSlot(
        'MEMBER #020',
        'Pallavi',
        'OC Member',
        'Pallavi-Documentation.webp',
        'Organizing committee member in the Documentation Team.'
      ),
      memberSlot(
        'MEMBER #021',
        'Sharanya Baranwal',
        'OC Member',
        'Sharanya Baranwal - Documentation.webp',
        'Organizing committee member in the Documentation Team.'
      ),
    ],
  },
  {
    id: 'smp',
    num: '05',
    eyebrow: '05 // PORTFOLIO WING',
    title: 'SMP Team',
    filterLabel: 'SMP',
    subtitle: '1 Lead, 1 Co-Lead, 2 OC Members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: 'smp',
    members: [
      memberSlot(
        'MEMBER #022',
        'B Rejoy',
        'SMP Lead',
        'rejoy .webp',
        'Leads AARNA’s social storytelling, reel direction, and digital community growth.',
        'id-photo-smp-lead'
      ),
      memberSlot(
        'MEMBER #023',
        'A Kalyan',
        'SMP Co-Lead',
        'A.KALYAN - SMP CO-LEAD.webp',
        'Coordinates event reels, social media trends, and audience engagement.',
        'id-photo-smp-colead'
      ),
      memberSlot(
        'MEMBER #024',
        'Isaac Tony',
        'OC Member',
        'Isaac-SMP.webp',
        'Organizing committee member in the SMP Team.'
      ),
      memberSlot(
        'MEMBER #025',
        'Sisera',
        'OC Member',
        'Sisera - SMP.webp',
        'Organizing committee member in the SMP Team.'
      ),
    ],
  },
  {
    id: 'sponsorship',
    num: '06',
    eyebrow: '06 // PORTFOLIO WING',
    title: 'Sponsorship Team',
    filterLabel: 'Sponsorship',
    subtitle: '1 Lead, 1 Co-Lead, 2 OC Members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: null,
    members: [
      memberSlot(
        'MEMBER #026',
        'K Kruthi',
        'Sponsorship Lead',
        'Kruthi-sponsershiplead.webp',
        'Leads sponsor outreach, brand partnerships, and funding initiatives for AARNA.'
      ),
      memberSlot(
        'MEMBER #027',
        'K Jyothsna',
        'Sponsorship Co-Lead',
        'Jyothsna_ Sponsorship.webp',
        'Supports sponsorship decks, partner relations, and event collaborations.'
      ),
      memberSlot(
        'MEMBER #028',
        'Mithun Teja',
        'OC Member',
        'Mithun teja(sponsorship).webp',
        'Organizing committee member in the Sponsorship Team.'
      ),
      memberSlot(
        'MEMBER #029',
        'Rohan',
        'OC Member',
        'Rohan-Sponsorship-oc.webp',
        'Organizing committee member in the Sponsorship Team.'
      ),
    ],
  },
  {
    id: 'hospitality',
    num: '07',
    eyebrow: '07 // PORTFOLIO WING',
    title: 'Hospitality Team',
    filterLabel: 'Hospitality',
    subtitle: '1 Lead, 1 Co-Lead, 4 OC Members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: 'hospitality',
    members: [
      memberSlot(
        'MEMBER #030',
        'Varsha Priya',
        'Hospitality Lead',
        'Varsha Priya Hospitality Lead.webp',
        'Ensures every guest speaker, mentor, and student feels welcomed at AARNA events.',
        'id-photo-hospitality-lead'
      ),
      memberSlot(
        'MEMBER #031',
        'Kripa Patel',
        'Hospitality Co-Lead',
        'Kripa Patel - Hospitality Co-Lead.webp',
        'Manages venue setups, check-in desks, and sprint day logistics across campus.',
        'id-photo-hospitality-colead'
      ),
      memberSlot(
        'MEMBER #032',
        'M. Rutvika',
        'Hospitality Coordinator',
        'M. Rutvika- Hospitality Coordinator.webp',
        'Coordinator in the Hospitality Team.'
      ),
      memberSlot(
        'MEMBER #033',
        'Anushka Bhuvakar',
        'OC Member',
        'ANUSHKA BHUVAKAR -HOSPITALITY.webp',
        'Organizing committee member in the Hospitality Team.'
      ),
      memberSlot(
        'MEMBER #034',
        'Navya Sahithi',
        'OC Member',
        'NAVYA SAHITHI-HOSPITALITY.webp',
        'Organizing committee member in the Hospitality Team.'
      ),
      memberSlot(
        'MEMBER #035',
        'P. Harsha Teja',
        'OC Member',
        'p.harsha Teja -hospatality.webp',
        'Organizing committee member in the Hospitality Team.'
      ),
    ],
  },
  {
    id: 'marketing',
    num: '08',
    eyebrow: '08 // PORTFOLIO WING',
    title: 'Marketing Team',
    filterLabel: 'Marketing',
    subtitle: '1 Lead, 1 Co-Lead, 4 OC Members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: 'marketing',
    members: [
      memberSlot(
        'MEMBER #036',
        'Yashaswini',
        'Marketing Lead',
        'yashaswini_marketing.webp',
        'Architects campus launch campaigns, club collaborations, and outreach narratives.',
        'id-photo-marketing-lead'
      ),
      memberSlot(
        'MEMBER #037',
        'Srilaxmi Reddy Gujjula',
        'Marketing Co-Lead',
        'srilaxmi reddy gujjula-marketing.webp',
        'Leads external partnerships, alumni outreach, and event promotion sprints.',
        'id-photo-marketing-colead'
      ),
      memberSlot(
        'MEMBER #038',
        'Amogh P',
        'OC Member',
        'Amogh-Marketing.webp',
        'Organizing committee member in the Marketing Team.'
      ),
      memberSlot(
        'MEMBER #039',
        'Revathi A',
        'OC Member',
        'REVATHI-MARKETING.webp',
        'Organizing committee member in the Marketing Team.'
      ),
      memberSlot(
        'MEMBER #040',
        'Shruti K',
        'OC Member',
        'Shruti - Marketing.webp',
        'Organizing committee member in the Marketing Team.'
      ),
      memberSlot(
        'MEMBER #041',
        'Sreemayi Reddy',
        'OC Member',
        'sreemayi reddy - marketing.webp',
        'Organizing committee member in the Marketing Team.'
      ),
    ],
  },
  {
    id: 'production',
    num: '09',
    eyebrow: '09 // PORTFOLIO WING',
    title: 'Production Team',
    filterLabel: 'Production',
    subtitle: '1 Lead, 1 Co-Lead, 2 OC Members',
    rightLinkLabel: 'PORTFOLIO',
    rightLinkType: 'portfolio',
    portfolioId: 'production',
    members: [
      memberSlot(
        'MEMBER #042',
        'E Pawan',
        'Production Lead',
        'pawan.webp',
        'Directs studio shoots, event coverage, and live stage AV production.',
        'id-photo-production-lead'
      ),
      memberSlot(
        'MEMBER #043',
        'R Harshith',
        'Production Co-Lead',
        'Harshith production.webp',
        'Runs camera crews, lighting setups, audio engineering, and post-production.',
        'id-photo-production-colead'
      ),
      memberSlot(
        'MEMBER #044',
        'Ashwin Reddy',
        'OC Member',
        'ASHWIN REDDY-PRODUTION.webp',
        'Organizing committee member in the Production Team.'
      ),
      memberSlot(
        'MEMBER #045',
        'Deekshith',
        'OC Member',
        'Deekshith Production OC.webp',
        'Organizing committee member in the Production Team.'
      ),
    ],
  },
];

export const teamFilterOptions = [
  { id: 'All', label: `All (${teamSectionsData.length})` },
  ...teamSectionsData.map((s) => ({ id: s.id, label: s.filterLabel })),
];

export const totalTeamMembers = teamSectionsData.reduce(
  (sum, s) => sum + s.members.length,
  0
);
