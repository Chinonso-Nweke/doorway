// Africa layer for Doorway. Loaded after data.js.
// The original checks were made for Nigerian passport holders, so every entry keeps that answer in `nigeria`.
// `elig` says how far the answer travels to other African countries:
//   africa = the scholarship is for citizens of African countries (the official rules say so)
//   all    = open to all nationalities, or to all non-EU/non-national students, as the official rules are written
//   check  = the rules depend on the country (embassy calls, country lists, quotas). Only the countries in `only` are confirmed.
// For `check` entries without `only`, we have confirmed Nigeria and nothing else. The app says so plainly.
(function () {
  const D = window.DOORWAY;
  const AFRICA = ["Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cabo Verde", "Cameroon", "Central African Republic", "Chad", "Comoros", "Congo (Republic)", "Côte d'Ivoire", "Democratic Republic of the Congo", "Djibouti", "Egypt", "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea", "Guinea-Bissau", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Mali", "Mauritania", "Mauritius", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda", "São Tomé and Príncipe", "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa", "South Sudan", "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda", "Zambia", "Zimbabwe"];
  D.africa = AFRICA;

  D.items.push(
    {
      id: "aaa", name: "Australia Awards Scholarships for Africa", by: "Australian Government (DFAT)", country: "Australia", region: "Oceania",
      levels: ["Masters"], funding: "full", deadline: null, opens: "2027-02-01",
      expected: "The 2028 round opens in February 2027. The last round closed 30 April, so expect a similar close.", expSort: "2027-02-01",
      note: "Master's only, in priority fields (agriculture and food security, climate change, foreign policy and international security, gender and social inclusion, mining and energy). You apply from your home country. You need 5 years of work experience and must be in work when you apply.",
      covers: "Full tuition, return flights, a one-off establishment allowance, a contribution to living costs, health cover and an introductory academic programme.",
      nigeria: "Yes. Nigeria is one of the 25 African countries on the 2027 intake list. The list can change each year, so read the 2028 profile when it comes out.",
      url: "https://australiaawardsafrica.org/awards/apply/", src: "official",
      req: ["Citizenship of an eligible African country", "Age 25 or older on 1 February of the study year", "Degree equal to an Australian bachelor's", "5 years of work experience in a related field, and a job when you apply", "IELTS 6.5 overall with no band below 6.0 (or TOEFL or PTE equivalent)", "Passport (data page)", "Referee reports and employer letter"],
      elig: "africa", only: ["Algeria", "Angola", "Botswana", "Côte d'Ivoire", "Democratic Republic of the Congo", "Egypt", "Ethiopia", "Gambia", "Ghana", "Guinea", "Kenya", "Madagascar", "Malawi", "Mauritius", "Morocco", "Mozambique", "Namibia", "Nigeria", "Rwanda", "Sierra Leone", "South Africa", "Tanzania", "Uganda", "Zambia", "Zimbabwe"]
    },
    {
      id: "akf-isp", name: "Aga Khan Foundation International Scholarship Programme", by: "Aga Khan Foundation", country: "Canada, USA, France, Portugal", region: "Other",
      levels: ["Masters", "PhD"], funding: "partial", deadline: null, opens: null,
      expected: "The 2026/27 round is closed. The next opens in early 2027. The foundation gives no date yet.", expSort: "2027-03-01",
      note: "Half the award is a grant and half is a loan you repay after you graduate, and a guarantor must co-sign. Master's gets priority. Preference goes to people under 30 with real financial need. It is not available for study in the UK or Russia.",
      covers: "Tuition and student living costs. Not international travel, clothing, furniture or family living costs.",
      nigeria: "No. Nigeria is not on the eligible list. The African countries on it are Egypt, Kenya, Madagascar, Mozambique, Tanzania and Uganda.",
      url: "https://the.akdn/en/international-scholarships", src: "official",
      req: ["Citizenship of an eligible country, applying through the local Aga Khan office", "Admission or an application to a postgraduate programme", "Proof of financial need", "A guarantor who will co-sign", "Transcripts and degree certificate", "Statement and references"],
      elig: "africa", only: ["Egypt", "Kenya", "Madagascar", "Mozambique", "Tanzania", "Uganda"]
    }
  );

  const CLASS = {
    africa: ["afox", "mcf-cam", "mcf-cmu", "mcf-earth", "mcf-ughe", "mcf-queens", "mcf-berk", "mandela-rhodes"],
    all: ["eiffel", "gates", "doha", "ubc", "trent", "turkey", "bi", "maastricht", "kuleuven", "vmu", "vu-waiver", "khalifa", "vilnius-tech", "holland", "erasmus", "ntu", "lincoln", "khs", "yenching", "rotary", "polimi", "delft", "dsu", "chalmers"]
  };
  // Entries that are only confirmed for named countries.
  const ONLY = {
    ptdf: ["Nigeria"], "fulbright-ng": ["Nigeria"], "taiwan-moe": ["Nigeria"], romania: ["Nigeria"],
    "ucl-great": ["Egypt", "Ghana", "Nigeria"],
    "rhodes-wa": ["Nigeria"] // West Africa constituency. Other countries in it were not confirmed here.
  };
  D.items.forEach((i) => {
    if (i.elig) return;
    i.elig = CLASS.africa.includes(i.id) ? "africa" : CLASS.all.includes(i.id) ? "all" : "check";
    if (ONLY[i.id]) i.only = ONLY[i.id];
  });


  // Subject areas, only where the official rules name them. Anything not listed here is open to any subject.
  const FIELDS = {
    aaa: ["agriculture", "energy", "politics", "development"],
    doha: ["humanities", "politics", "development"],
    ptdf: ["energy"],
    jjwb: ["development"],
    "daad-epos": ["development"],
    rotary: ["politics", "development"],
    "mcf-ughe": ["health"]
  };
  D.items.forEach((i) => { if (FIELDS[i.id] && !i.fields) i.fields = FIELDS[i.id]; });

  D.watch.push({ name: "Mastercard Foundation Scholars at the University of Cape Town", note: "African citizens. The 2027 postgraduate round closed 31 October 2026 on listings. Expect the next round to open around August to September 2027.", url: "https://www.uct.ac.za/mastercardfdn" });
  D.updated = "2026-12-30";
})();
