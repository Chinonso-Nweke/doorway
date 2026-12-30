// University database for the politics, international relations and data-and-politics pathways.
// Checked 30 Dec 2026 against official pages. A field left null means the page I read did not state it.
// `track`: politics, ir or data. `src`: official = read on the university's own page, reported = from a listing that quotes the university.
// Fees are in the local currency and are what the page gave for international (non-EU) students unless `feeNote` says otherwise.
window.DOORWAY_UNIS = {
  updated: "2026-12-30",
  items: [
    {
      id: "anu-pols", country: "Australia", uni: "Australian National University", programme: "Master of Political Science", degree: "Master of Political Science", track: "politics",
      faculty: "College of Arts and Social Sciences with the College of Asia and the Pacific", english: "Taught in English (the page does not say so directly)",
      duration: "1.5 years full-time (2 years for the Advanced version)", intakes: "Semester 1 and Semester 2",
      deadline: null, deadlineNote: "Semester 1 2027 closed for international applicants on 15 Dec 2026. The page gives no date yet for Semester 2 2027 or Semester 1 2028.",
      appFee: null, tuition: null, englishTest: null,
      intl: "Takes international applicants. The page does not mention Nigeria or any country rule.",
      entry: "GPA of at least 5.0 out of 7.",
      scholarship: null,
      course: "https://cass.anu.edu.au/degrees/master-political-science", admission: "https://cass.anu.edu.au/degrees/master-political-science", src: "official"
    },
    {
      id: "monash-ir", country: "Australia", uni: "Monash University", programme: "Master of International Relations (A6010)", degree: "Master of International Relations", track: "ir",
      faculty: "Faculty of Arts (links to the Arts course guide)", english: "Taught in English. IELTS or similar needed.",
      duration: "1, 1.5 or 2 years full-time, depending on your degree", intakes: "February and July",
      deadline: null, deadlineNote: "The course page lists no closing dates. You apply directly to Monash with course code A6010.",
      appFee: null, tuition: "A$47,840 a year for 2027 (48 credit points)", englishTest: "IELTS Academic 6.5 overall, at least 6.0 in each band (PTE, TOEFL iBT and others also listed)",
      intl: "Takes international applicants. The page does not mention Nigeria.",
      entry: "Length depends on your first degree: 2, 1.5 or 1 year.",
      scholarship: null,
      course: "https://www.monash.edu/study/courses/find-a-course/international-relations-a6010?international=true", admission: "https://www.monash.edu/study/courses/find-a-course/international-relations-a6010?international=true", src: "official"
    },
    {
      id: "uq-ir", country: "Australia", uni: "University of Queensland", programme: "Master of International Relations (5641)", degree: "Master of International Relations", track: "ir",
      faculty: "Not named on the page (St Lucia campus)", english: "Taught in English. IELTS needed.",
      duration: "1, 1.5 or 2 years (16, 24 or 32 units). International students study full-time only.", intakes: "Semester 1 (22 Feb 2027) and Semester 2 (26 Jul 2027)",
      deadline: "2027-05-31", deadlineNote: "International closing date for Semester 2 2027 is 31 May 2027. For Semester 1 it is 30 November of the year before.",
      appFee: null, tuition: "A$48,080 a year for 2027", englishTest: "IELTS Academic 6.5 overall, at least 6.0 in each band",
      intl: "Takes international applicants on a student visa. The page does not mention Nigeria.",
      entry: "Length depends on your first degree: 2, 1.5 or 1 year.",
      scholarship: null,
      course: "https://study.uq.edu.au/study/program/Master-of-International-Relations-5641", admission: "https://study.uq.edu.au/study/program/Master-of-International-Relations-5641", src: "official"
    },
    {
      id: "unsw-ir", country: "Australia", uni: "UNSW Sydney", programme: "Master of International Relations (8233)", degree: "Master of International Relations", track: "ir",
      faculty: "Faculty of Arts, Design and Architecture (Kensington campus)", english: "Taught in English. Proof of English is needed before an offer.",
      duration: "1 year (Stream A), 1.7 years (Stream B) or 2 years (Stream C)", intakes: "Terms 1 and 3",
      deadline: null, deadlineNote: "The page gives no dates. It points to UNSW's application closing dates page.",
      appFee: null, tuition: null, englishTest: "English test, prior study in English, or other qualifications",
      intl: "Takes international applicants. The page does not mention Nigeria.",
      entry: "65% credit average.",
      scholarship: null,
      course: "https://www.unsw.edu.au/study/postgraduate/master-of-international-relations", admission: "https://www.unsw.edu.au/study/postgraduate/master-of-international-relations", src: "official"
    },
    {
      id: "usyd-ir", country: "Australia", uni: "University of Sydney", programme: "Master of International Relations", degree: "Master of International Relations (with Graduate Certificate and Diploma exits)", track: "ir",
      faculty: "Discipline of Government and International Relations, School of Social and Political Sciences", english: "Taught in English",
      duration: "1.5 years for a bachelor's holder (72 credit points), 1 year with an honours degree", intakes: "Not on the handbook page",
      deadline: null, deadlineNote: "The handbook page gives no application dates or fees. Check Sydney's course page.",
      appFee: null, tuition: null, englishTest: null,
      intl: "The handbook page does not say. Sydney takes international students, so confirm on the course page.",
      entry: "Not on the handbook page. It points to the course resolutions.",
      scholarship: null,
      course: "https://www.sydney.edu.au/handbooks/arts-pg/coursework-areas/international-relations/overview.html", admission: "https://www.sydney.edu.au/handbooks/arts-pg/coursework-areas/international-relations/overview.html", src: "official"
    },

    {
      id: "leiden-ip", country: "Netherlands", uni: "Leiden University", programme: "MSc Political Science: International Politics", degree: "MSc in Political Science (specialisation International Politics)", track: "ir",
      faculty: "Institute of Political Science (Social and Behavioural Sciences)", english: "Taught in English, full-time, in Leiden",
      duration: null, intakes: "February and September",
      deadline: "2027-04-01", deadlineNote: "Non-EU/EEA deadline for the September 2027 intake is 1 April 2027 (the February 2027 deadline, 15 Oct 2026, has passed). From the Dutch government's Study in NL listing of Leiden's dates.",
      appFee: "€100, non-refundable, for applicants with an international degree", tuition: "€22,300 for non-EU/EEA students in 2026/27", englishTest: "On Leiden's separate admission requirements page",
      intl: "Takes non-EU applicants. The pages I read name no Nigeria rule. Admission requirements for foreign degrees are on Leiden's separate page.",
      entry: "On Leiden's admission requirements page.",
      scholarship: null,
      course: "https://www.universiteitleiden.nl/en/education/study-programmes/master/political-science/international-politics", admission: "https://www.universiteitleiden.nl/en/education/study-programmes/master/political-science/international-politics/admission-and-application/application-procedure", src: "reported"
    },
    {
      id: "uva-ir", country: "Netherlands", uni: "University of Amsterdam", programme: "Master's International Relations (Political Science)", degree: "Master's in Political Science, International Relations track", track: "ir",
      faculty: "Not named on the page", english: "Fully taught in English",
      duration: null, intakes: "September",
      deadline: "2027-02-15", deadlineNote: "Earliest non-EEA window I found: Studielink by 5 Feb 2027 and SIS by 15 Feb 2027, for applicants who also want a scholarship. Other windows run to March and early April. This comes from a sibling UvA political science page, so confirm the exact dates on the International Relations page.",
      appFee: "€100, non-refundable, for applicants with an international bachelor's diploma", tuition: null, englishTest: "On the UvA admission page",
      intl: "Takes non-EEA applicants. The pages I read name no Nigeria rule.",
      entry: "Check the entry requirements step on the UvA page.",
      scholarship: null,
      course: "https://www.uva.nl/en/programmes/masters/political-science-international-relations/application-and-admission/application-and-admission.html", admission: "https://www.uva.nl/en/programmes/masters/political-science-international-relations/application-and-admission/application-and-admission.html", src: "reported"
    },
    {
      id: "ru-ir", country: "Netherlands", uni: "Radboud University", programme: "Master's in International Relations", degree: "Master's in International Relations (political science)", track: "ir",
      faculty: "Not named on the page (Nijmegen School of Management)", english: "Taught in English. Fluent written and spoken English required.",
      duration: null, intakes: "September",
      deadline: "2027-04-01", deadlineNote: "Non-EU/EEA: 1 April 2027 for September 2027. With a scholarship application: 31 January 2027. Applications opened 1 October 2026.",
      appFee: "€100, non-refundable, for applicants with international education", tuition: "On Radboud's separate tuition page", englishTest: "IELTS Academic 6.5 overall and 6.5 writing, or TOEFL iBT 90 with subscores of 22. Online tests are not accepted.",
      intl: "Takes non-EU/EEA applicants. The page names no Nigeria rule.",
      entry: "A political science bachelor's with at least 18 ECTS in research methods and independent research experience.",
      scholarship: "Apply by 31 January 2027 if you also want to be considered for a scholarship.",
      course: "https://www.ru.nl/en/education/masters/international-relations/admission-and-application", admission: "https://www.ru.nl/en/education/masters/international-relations/admission-and-application", src: "official"
    },
    {
      id: "vu-ir", country: "Netherlands", uni: "Vrije Universiteit Amsterdam", programme: "Master's Political Science: International Relations: Peace and Security", degree: "MSc Political Science", track: "ir",
      faculty: "Faculty of Social Sciences", english: "Taught in English",
      duration: null, intakes: "September",
      deadline: null, deadlineNote: "The admissions page links to a separate deadlines page. It gives dates only for Dutch-degree applicants.",
      appFee: "€100, non-refundable. Paid once even if you apply to several programmes, and valid for two years.", tuition: null, englishTest: "IELTS 7.0 minimum, or TOEFL iBT 100. Tests must be under 2 years old.",
      intl: "Takes international applicants. The Admission Board decides whether your degree is equivalent. The page names no Nigeria rule.",
      entry: "A degree equal to a Dutch research-university bachelor's.",
      scholarship: "See vu.nl/scholarships.",
      course: "https://vu.nl/en/education/master/political-science-international-relations-peace-and-security/admissions", admission: "https://vu.nl/en/education/master/political-science-international-relations-peace-and-security/admissions", src: "official"
    },
    {
      id: "rug-irio", country: "Netherlands", uni: "University of Groningen", programme: "International Relations and International Organization (track of the Master's in International Relations)", degree: "Master's in International Relations (MA)", track: "ir",
      faculty: "Faculty of Arts, Department of International Relations and International Organization", english: "Taught in English",
      duration: "1 year (60 ECTS)", intakes: "February and September",
      deadline: "2027-05-01", deadlineNote: "Non-EU/EEA students: 1 May 2027 for September 2027.",
      appFee: null, tuition: "€20,500 for non-EU/EEA students in 2027/28, from the University of Groningen", englishTest: "IELTS 6.5 overall",
      intl: "Students with non-Dutch qualifications are not admitted automatically. The page names no Nigeria rule.",
      entry: "Applicants with a non-Dutch degree are assessed by the admissions board.",
      scholarship: null,
      course: "https://www.studyinnl.org/dutch-education/studies/international-relations-and-international-organization-4476-university-of-groningen", admission: "https://www.rug.nl/education/application-enrolment-tuition-fees/admission/non-dutch-qualification/master-non-dutch-qualification?lang=en", src: "reported"
    },
    {
      id: "vu-ssds", country: "Netherlands", uni: "Vrije Universiteit Amsterdam", programme: "Social Sciences for a Digital Society (research master)", degree: "Master of Science (research master, computational social science)", track: "data",
      faculty: "Faculty of Social Sciences", english: "Taught in English",
      duration: "2 years", intakes: "September",
      deadline: null, deadlineNote: "Dates are on the VU admissions page.",
      appFee: "€100, non-refundable (VU's standard fee)", tuition: null, englishTest: null,
      intl: "Takes international applicants. The page names no Nigeria rule.",
      entry: "GPA of at least 7.5 on the Dutch scale or the international equivalent.",
      scholarship: "See vu.nl/scholarships.",
      course: "https://vu.nl/en/education/master/social-sciences-for-a-digital-society", admission: "https://vu.nl/en/education/master/social-sciences-for-a-digital-society/admissions", src: "official"
    },

    {
      id: "gi-irps", country: "Switzerland", uni: "Geneva Graduate Institute", programme: "Master in International Relations / Political Science", degree: "Master in International Relations/Political Science (120 ECTS)", track: "ir",
      faculty: "Department of International Relations/Political Science", english: "Taught in English. C1 required.",
      duration: "2 years (120 ECTS)", intakes: "September",
      deadline: "2027-01-14", deadlineNote: "September 2027 rounds: 14 Jan 2027 (fee CHF 100, decisions 15 Mar), then 15 Mar 2027 (fee CHF 200). Financial aid can only be requested in the January round (the page says both 14 and 15 January). Late applications are not accepted.",
      appFee: "CHF 100 in January, CHF 200 in March. It cannot be waived.", tuition: "CHF 8,000 a year if you apply from abroad (CHF 5,000 if you live in Switzerland). Living costs at least CHF 2,000 a month.", englishTest: "IELTS Academic 7.0 overall, or TOEFL iBT 100, or Cambridge C1 or C2 (185). Duolingo and Linguaskill are not accepted.",
      intl: "Takes international applicants. The page names no Nigeria rule.",
      entry: "Transcripts, degree certificates, references, a motivation letter and a CV.",
      scholarship: "Financial aid in the January round only.",
      course: "https://www.graduateinstitute.ch/node/63151", admission: "https://graduateinstitute.ch/application", src: "official"
    },
    {
      id: "hsg-mia", country: "Switzerland", uni: "University of St.Gallen (HSG)", programme: "International Affairs and Governance (MIA)", degree: "Master of Arts HSG in International Affairs and Governance", track: "ir",
      faculty: "School of Economics and Political Science", english: "Taught in English. C1 recommended at the start.",
      duration: "3 semesters (90 ECTS)", intakes: "Autumn",
      deadline: "2027-04-30", deadlineNote: "The admission page says applications run 1 October to 30 April without naming the year. A listing gives 1 Oct 2026 to 30 Apr 2027 for autumn 2027. Confirm on the page.",
      appFee: "CHF 268", tuition: "CHF 6,658 a year, as St.Gallen states on its dual-degree page", englishTest: "No English test needed to apply. C1 recommended.",
      intl: "Selection process for all applicants. The page names no Nigeria rule.",
      entry: "A recognised degree with at least 180 ECTS, and proof of accounting knowledge (or you take St.Gallen's accountancy exam). GMAT or GRE is optional.",
      scholarship: null,
      course: "https://www.unisg.ch/en/studying/admission/admission-master/international-affairs-and-governance", admission: "https://www.unisg.ch/en/studying/admission/admission-master/international-affairs-and-governance", src: "reported"
    },
    {
      id: "eth-macis", country: "Switzerland", uni: "ETH Zurich with the University of Zurich", programme: "Comparative and International Studies (MACIS)", degree: "Master of Arts in Comparative and International Studies (ETH UZH)", track: "politics",
      faculty: "ETH Department of Humanities, Social and Political Sciences, with the UZH Faculty of Arts", english: "All courses taught in English. Proof of C1 needed by the deadline.",
      duration: "3 semesters, 90 ECTS (UZH's political science page says 120 ECTS, so confirm)", intakes: "Autumn",
      deadline: "2027-04-30", deadlineNote: "30 April 2027 for autumn 2027, for applicants with an international bachelor's (from my earlier read of the ETH page; confirm it).",
      appFee: null, tuition: null, englishTest: "C1. Bachelor's from Australia, Ireland, New Zealand, the UK or the US needs no confirmation of language. Others need an official confirmation of English teaching or a certificate.",
      intl: "Takes international applicants. The pages I read name no Nigeria rule.",
      entry: "A bachelor's in political science, public policy, economics, sociology, psychology, humanities, business studies or law. Selective admission.",
      scholarship: null,
      course: "https://uzh.ch/en/studies/programs/master/comparative_international_studies.html", admission: "https://ethz.ch/en/studies/master/application/master-macis.html", src: "official"
    },
    {
      id: "unige-pols", country: "Switzerland", uni: "University of Geneva", programme: "Master in Political Science", degree: "Master of Arts in Political Science", track: "politics",
      faculty: "Geneva School of Social Sciences", english: "Taught in French and English",
      duration: "1.5 years (3 semesters, 90 ECTS)", intakes: "September",
      deadline: "2027-02-28", deadlineNote: "The Political Science page still shows 28 February 2026. Geneva's other master's pages show 28 February 2027, so expect 28 February 2027 and confirm.",
      appFee: null, tuition: "CHF 500 per semester", englishTest: "Not on the page I read",
      intl: "The page names no Nigeria rule. Applicants who have never studied at Geneva apply online and enrol with the university.",
      entry: "A bachelor's in political science (international relations orientation) or an equivalent degree in another field, with co-requisite courses of 6 to 30 credits or a 60-credit complementary programme.",
      scholarship: null,
      course: "https://www.unige.ch/bachelor-master/en/masters/political-science", admission: "https://www.unige.ch/sciences-societe/formations/inscription/masteradmissions/", src: "official"
    },
    {
      id: "lu-lumacss", country: "Switzerland", uni: "University of Lucerne", programme: "Lucerne Master in Computational Social Sciences (LUMACSS)", degree: "Master of Arts in Computational Social Sciences", track: "data",
      faculty: "Faculty of Humanities and Social Sciences (Department of Political Science)", english: "Most courses are in English. The university recommends C1 in English and German.",
      duration: "4 semesters, 120 ECTS", intakes: null,
      deadline: null, deadlineNote: "I could not read the current dates. Use the University of Lucerne admission page.",
      appFee: null, tuition: null, englishTest: null,
      intl: "Open to students from different backgrounds, including computational science graduates. The page names no Nigeria rule.",
      entry: "Open to social science graduates and to computational science graduates.",
      scholarship: null,
      course: "https://www.unilu.ch/lumacss/", admission: "https://www.unilu.ch/en/study/application-and-admission/", src: "official"
    }
  ],
  notes: [
    "Australia: I found no data-and-politics master's on the pages I read. UNSW, ANU and Monash have data science courses outside politics, so check their course lists.",
    "None of the pages I read states a rule for Nigerian or other African degrees. Admissions offices judge each foreign degree, so email them with your transcript before you pay a fee.",
    "Fees change every year. Treat each as the figure on the day I read the page."
  ]
};
