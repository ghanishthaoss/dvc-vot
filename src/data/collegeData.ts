export interface SubjectCourse {
  subject: string;
  creditHours: number;
  theoryMarks: number;
  practicalMarks: number;
  fullMarks: number;
  category: 'Compulsory' | 'Elective';
}

export interface FacultyMember {
  name: string;
  role: string;
  qualification: string;
  block: 'Science Block' | 'Management & Education Block';
}

export interface ScholarshipTier {
  sn: number;
  criteria: string;
  discount: string;
  minGpa?: number;
  maxGpa?: number;
  isTopper?: boolean;
  communityOnly?: boolean;
}

export interface ProgramInfo {
  id: 'science' | 'management' | 'education' | 'bbs';
  name: string;
  shortName: string;
  affiliation: string;
  level: string;
  summary: string;
  compulsorySubjects: string[];
  electiveOptions: string[];
  subjects: SubjectCourse[];
  scholarships?: ScholarshipTier[];
}

export interface AdmissionStep {
  step: number;
  title: string;
  timing: string;
  description: string;
}

export interface CollegeKnowledgeBase {
  institutionName: string;
  groupName: string;
  collegeWingName: string;
  established: string;
  ceebCode: string;
  address: string;
  phones: string[];
  email: string;
  website: string;
  mapUrl: string;
  affiliations: string[];
  vision: string;
  mission: string;
  leadership: {
    principal: {
      name: string;
      title: string;
      qualification: string;
      message: string;
    };
    chairman: {
      name: string;
      title: string;
      message: string;
    };
  };
  hallmarks: {
    title: string;
    description: string;
  }[];
  programs: ProgramInfo[];
  admissionOverview: {
    entranceSummary: string;
    requiredDocuments: string[];
    timeline: AdmissionStep[];
    needBasedAid: string;
  };
  faculty: FacultyMember[];
}

export const DANG_VALLEY_DATA: CollegeKnowledgeBase = {
  institutionName: 'Dang Valley Secondary School',
  groupName: 'Dang Valley Education Group',
  collegeWingName: 'Dang Valley College',
  established: '2057 B.S. (2000 A.D.)',
  ceebCode: '537409',
  address: 'Bharatpur, Ghorahi-15, Dang, Lumbini Province, Nepal',
  phones: ['082-561664', '082-560884'],
  email: 'info@dangvalley.edu.np',
  website: 'https://www.dangvalley.edu.np',
  mapUrl: 'https://maps.app.goo.gl/WQ1kjTAez2b6tg1U6',
  affiliations: [
    'National Examination Board (NEB) — Class 11 & 12 (+2) in Science, Management, and Education',
    'Tribhuvan University (TU) — Bachelor of Business Studies (BBS) under Dang Valley College',
  ],
  vision:
    'To make the institution a prestigious hub of learning in the western region of Nepal, providing quality education at an affordable fee structure while empowering aspiring students to thrive in the face of modernization and globalization.',
  mission:
    'To foster a dynamic learning environment that empowers students to grow academically, socially, and professionally—nurturing innovation, critical thinking, ethical responsibility, and readiness for a rapidly evolving world.',
  leadership: {
    principal: {
      name: 'Bishnu Bahadur Banjade',
      title: 'Principal',
      qualification: 'MA in Mathematics',
      message:
        'Dang Valley stands as an epitome of academic excellence — a vibrant and dynamic educational institution where dreams are shaped and futures begin. Our primary mission is to foster a learning environment that empowers students to grow academically, socially, and professionally. We are committed to nurturing innovation, encouraging critical thinking, and preparing students to face the challenges of a rapidly evolving world.',
    },
    chairman: {
      name: 'Prof. Dr. Bin Bahadur Singh Oli',
      title: 'Chairman',
      message:
        'With successful completion of 25 glorious years of academic achievement since 2057 B.S. at Bharatpur, Dang, our sole aim remains educating the nation ethically by imparting quality education at an affordable cost without any compromise, inclusively grooming students to be smart, competitive, responsible, and patriotic.',
    },
  },
  hallmarks: [
    {
      title: 'Experienced Faculty',
      description:
        'Led by highly experienced teachers and professors across Science, Management, and Education.',
    },
    {
      title: 'Academic Environment',
      description:
        'Structured academic rigor with three NEB +2 streams (Science, Management, Education) and TU BBS.',
    },
    {
      title: 'Flexible Shifts',
      description:
        'Operates in both Morning and Day shifts to accommodate diverse student schedules.',
    },
    {
      title: 'Prime Location & Transport',
      description:
        'Centrally located at Bharatpur, Ghorahi-15 with school bus services reaching outer valley areas.',
    },
    {
      title: 'Labs & Library',
      description:
        'Dedicated Computer, Physics, and Biology laboratories alongside a well-stocked physical and reference library.',
    },
    {
      title: 'Food & Catering',
      description:
        'Hygienic and quality canteen and catering facilities available within campus premises.',
    },
  ],
  programs: [
    {
      id: 'science',
      name: 'Faculty of Science (+2)',
      shortName: '+2 Science',
      affiliation: 'National Examination Board (NEB)',
      level: 'Grades 11 & 12',
      summary:
        'Develops analytical and scientific thinking through Physics, Chemistry, Biology, Computer Science, and Mathematics. Prepares students for careers in medicine, engineering, IT, and scientific research.',
      compulsorySubjects: ['Physics', 'Chemistry', 'English', 'Nepali'],
      electiveOptions: [
        'Computer Science or Biology',
        'Mathematics or Social Studies & Life Skill',
      ],
      subjects: [
        { subject: 'Physics', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Chemistry', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'English', creditHours: 4, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Nepali', creditHours: 3, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Mathematics', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
        { subject: 'Computer Science', creditHours: 5, theoryMarks: 50, practicalMarks: 50, fullMarks: 100, category: 'Elective' },
        { subject: 'Biology', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
        { subject: 'Social Studies & Life Skill', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
      ],
      scholarships: [
        { sn: 1, criteria: 'Entrance Topper', discount: 'Full Scholarship', isTopper: true },
        { sn: 2, criteria: 'Above 3.91 GPA', discount: 'Full Scholarship', minGpa: 3.91, maxGpa: 4.0 },
        { sn: 3, criteria: '3.61 to 3.90 GPA', discount: 'Monthly Fee Free', minGpa: 3.61, maxGpa: 3.9 },
        { sn: 4, criteria: '3.21 to 3.60 GPA', discount: '50% Free in Admission Fee & 25% Monthly Fee', minGpa: 3.21, maxGpa: 3.6 },
        { sn: 5, criteria: '2.81 to 3.20 GPA', discount: '25% Monthly Fee & 25% Admission Fee (Community School)', minGpa: 2.81, maxGpa: 3.2, communityOnly: true },
      ],
    },
    {
      id: 'management',
      name: 'Faculty of Management (+2)',
      shortName: '+2 Management',
      affiliation: 'National Examination Board (NEB)',
      level: 'Grades 11 & 12',
      summary:
        'Builds essential business, financial, and economic foundations through Accountancy, Business Studies, Finance, Computer Science, and Economics for corporate and entrepreneurial careers.',
      compulsorySubjects: ['Accountancy', 'Economics', 'English', 'Nepali'],
      electiveOptions: [
        'Finance or Business Studies or Computer Science',
        'Mathematics or Social Studies & Life Skill',
      ],
      subjects: [
        { subject: 'Accountancy', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Economics', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'English', creditHours: 4, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Nepali', creditHours: 3, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Business Studies', creditHours: 4, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
        { subject: 'Computer Science', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
        { subject: 'Mathematics', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
        { subject: 'Social Studies & Life Skill', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
      ],
      scholarships: [
        { sn: 1, criteria: 'Entrance Topper', discount: 'Full Scholarship', isTopper: true },
        { sn: 2, criteria: 'Above 3.60 GPA', discount: 'Full Scholarship', minGpa: 3.61, maxGpa: 4.0 },
        { sn: 3, criteria: '3.40 to 3.60 GPA', discount: '50% Admission & 50% Monthly Fee', minGpa: 3.4, maxGpa: 3.6 },
        { sn: 4, criteria: '3.21 to 3.39 GPA', discount: '50% Admission & 25% Monthly Fee', minGpa: 3.21, maxGpa: 3.39 },
        { sn: 5, criteria: '2.81 to 3.20 GPA', discount: '25% Monthly Fee (Community School)', minGpa: 2.81, maxGpa: 3.2, communityOnly: true },
      ],
    },
    {
      id: 'education',
      name: 'Faculty of Education (+2)',
      shortName: '+2 Education',
      affiliation: 'National Examination Board (NEB)',
      level: 'Grades 11 & 12',
      summary:
        'Develops effective teaching methodology, social awareness, and communication skills for future educators, educational leaders, and community development professionals.',
      compulsorySubjects: [
        'Instructional Pedagogy & Evaluation',
        'Health & Physical Education',
        'English',
        'Nepali',
      ],
      electiveOptions: [
        'Optional English or Optional Nepali',
        'Mathematics or Social Studies & Life Skill',
      ],
      subjects: [
        { subject: 'Instructional Pedagogy & Evaluation', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Health & Physical Education', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'English', creditHours: 4, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Nepali', creditHours: 3, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Compulsory' },
        { subject: 'Optional English', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
        { subject: 'Optional Nepali', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
        { subject: 'Social Studies & Life Skill', creditHours: 5, theoryMarks: 75, practicalMarks: 25, fullMarks: 100, category: 'Elective' },
      ],
      scholarships: [
        { sn: 1, criteria: 'Entrance Topper', discount: 'Full Scholarship', isTopper: true },
        { sn: 2, criteria: 'Above 3.60 GPA', discount: 'Admission Fee 100%, Monthly 50%', minGpa: 3.61, maxGpa: 4.0 },
        { sn: 3, criteria: '3.21 to 3.60 GPA', discount: 'Admission Fee 50%', minGpa: 3.21, maxGpa: 3.6 },
        { sn: 4, criteria: '2.80 to 3.20 GPA', discount: 'Admission Fee 25%', minGpa: 2.8, maxGpa: 3.2 },
      ],
    },
    {
      id: 'bbs',
      name: 'Bachelor of Business Studies (BBS)',
      shortName: 'BBS (TU)',
      affiliation: 'Tribhuvan University (TU) — Dang Valley College',
      level: '4-Year Undergraduate',
      summary:
        'A 4-year full-time bachelor management degree under Tribhuvan University offered by Dang Valley College, covering Accounting, Finance, Marketing, Economics, and General Management in English and Nepali mediums.',
      compulsorySubjects: [
        'Business English & Business Statistics',
        'Microeconomics & Macroeconomics',
        'Financial & Cost Accounting',
        'Principles of Management & Business Law',
      ],
      electiveOptions: [
        '4th Year Concentration in Finance, Accountancy, Marketing, or Management',
        'Final Year Research Project / Report',
      ],
      subjects: [],
    },
  ],
  admissionOverview: {
    entranceSummary:
      'Admission to +2 programs begins with an entrance examination held each August (Shrawan), shortly after Grade 10 SEE results are announced. The exam assesses English, Mathematics, and Science. BBS admissions follow Tribhuvan University academic calendars for +2 or PCL graduates.',
    requiredDocuments: [
      'SEE / +2 Marksheet (Transcript)',
      'Character Certificate',
      'Citizenship Certificate or Birth Certificate',
      'Recent Passport-Size Photographs',
    ],
    timeline: [
      {
        step: 1,
        title: 'Entrance Announcement',
        timing: 'Post-SEE Results',
        description: 'Entrance exam date and application details are published shortly after SEE results.',
      },
      {
        step: 2,
        title: 'Entrance Examination',
        timing: 'Late August (Shrawan)',
        description: 'Evaluates readiness in core subjects including English, Mathematics, and Science.',
      },
      {
        step: 3,
        title: 'Result Publication',
        timing: 'Within 3 Days',
        description: 'Entrance results and merit scholarship eligibility are announced within 3 days.',
      },
      {
        step: 4,
        title: 'Admission & Document Submission',
        timing: 'Stated Deadline',
        description: 'Submit SEE Marksheet, Character Certificate, Citizenship/Birth Certificate, and complete fee payment.',
      },
      {
        step: 5,
        title: 'Orientation & Classes Begin',
        timing: 'September (Late Shrawan / Early Bhadra)',
        description: 'Welcome orientation program followed by the start of regular Morning and Day shift classes.',
      },
    ],
    needBasedAid:
      'Need-based financial aid supports students whose families face economic constraints. Applicants should visit the School Office at Bharatpur, Ghorahi-15 or call 082-561664 for an individual assessment.',
  },
  faculty: [
    { name: 'Bishnu Bahadur Banjade', role: 'Mathematics Teacher / Principal', qualification: 'MA in Mathematics', block: 'Science Block' },
    { name: 'Tej Bahadur Kunwar', role: 'Chemistry Teacher / Coordinator', qualification: 'MSc in Chemistry', block: 'Science Block' },
    { name: 'Chudamani Rajaure', role: 'Physics Teacher / Coordinator', qualification: 'MSc in Physics', block: 'Science Block' },
    { name: 'Tilak Pandey', role: 'Physics Teacher', qualification: 'MSc in Physics', block: 'Science Block' },
    { name: 'Subham Singh', role: 'Computer Science Teacher', qualification: 'MSc in CSIT', block: 'Science Block' },
    { name: 'Prof. Dr. Dharani Kumar Sharma', role: 'English Teacher', qualification: 'PhD in English', block: 'Science Block' },
    { name: 'Dinesh Bahadur Bhattarai', role: 'English Teacher', qualification: 'MA in English', block: 'Science Block' },
    { name: 'Dibakar Sharma', role: 'Nepali Teacher', qualification: 'MA in Nepali', block: 'Science Block' },
    { name: 'Lalmani Regmi', role: 'Zoology Teacher', qualification: 'MSc in Biology', block: 'Science Block' },
    { name: 'Ganesh Bhatta', role: 'Botany Teacher', qualification: 'MSc in Biology', block: 'Science Block' },
    { name: 'Krishna Prasad Poudel', role: 'Social Studies Teacher', qualification: 'MA in Social Studies', block: 'Science Block' },
    { name: 'Shyam Kumar Acharya', role: 'Business Studies Teacher', qualification: 'MBA', block: 'Management & Education Block' },
    { name: 'Sapana Subedi', role: 'Business Studies Teacher', qualification: 'MBS', block: 'Management & Education Block' },
    { name: 'Deepak Adhikari', role: 'Business Studies Teacher', qualification: 'MBS', block: 'Management & Education Block' },
    { name: 'Priyabrat Acharya', role: 'Economics Teacher', qualification: 'MA', block: 'Management & Education Block' },
    { name: 'Sulochana Banjade', role: 'Economics Teacher', qualification: 'MA', block: 'Management & Education Block' },
    { name: 'Keshab Raj Phokrel', role: 'Economics Teacher', qualification: 'MA', block: 'Management & Education Block' },
    { name: 'Tilak D.C.', role: 'Accountancy Teacher', qualification: 'MBS', block: 'Management & Education Block' },
    { name: 'Nim Bahadur Chaudhary', role: 'Accountancy Teacher', qualification: 'MBS', block: 'Management & Education Block' },
    { name: 'Sughosh Chhetry', role: 'Finance Teacher', qualification: 'MBS', block: 'Management & Education Block' },
    { name: 'Ishwari Prasad Ghimire', role: 'Finance Teacher', qualification: 'MBS', block: 'Management & Education Block' },
    { name: 'Arun Kumar Aryal', role: 'English Teacher', qualification: 'MA in English', block: 'Management & Education Block' },
    { name: 'Bimal Subedi', role: 'English Teacher', qualification: 'MA in English', block: 'Management & Education Block' },
    { name: 'Thamman Basnet', role: 'English Teacher', qualification: 'MA in English', block: 'Management & Education Block' },
    { name: 'Roshani Sharma', role: 'English Teacher', qualification: 'MA in English', block: 'Management & Education Block' },
  ],
};
