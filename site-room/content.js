// All the texts in the room. Bridges: the same ones as in the walk (/story/).
export const projects = [
  { id: "room", name: "My room", year: "2026", color: "#8a4b32", glyph: "M5 20h8M9 20l-3-7.500 5.500-5M10 5.500l3.500-1.500 5.500 6-6.500 3zM14.500 14.500v.1M17.500 13.500l.8 1.500",
    line: "My personal site as a 3D room. Every object opens something about me.", shots: ["my-room", "my-room-wireframe", "my-room-lamp-off", "my-room-agent"],
    points: ["The room is made in Blender with scripts. The MacBook, the typewriter and the jar are made from code; the lamp, the plant, the football and a few more are free models from Poly Haven.", "The light is calculated once in Blender and saved into the textures, twice: lamp on and lamp off. The browser doesn't have to calculate any light.", "The view is a real photo of Seville at dusk, by Benjamin Smith. The water, the clouds and the lights move.", "Agent view: the same room drawn live in letters, with a plain text file per object so any AI can read it.", "Built with AI. Three.js, no framework, no build step."],
    tags: "Live · Blender · Three.js · JavaScript", links: [["Code", "https://github.com/rodrigoromeroz/web-personal-room"]] },
  { id: "walk", name: "Walk my story", year: "2026", color: "#c0362c", glyph: "M4 17c4-9 12-9 16 0M4 17h16M8 12.200V17M12 10.300V17M16 12.200V17",
    line: "My story as a 3D walk across seven bridges, from 15 to today.", shots: ["walk-my-story"],
    points: ["A third-person walk through seven bridges, one per stage: Indianapolis, Seville, Porto, Paris and the one still to find.", "Each bridge has milestones, awards and lessons to pick up along the way; they go into a backpack.", "The character earns XP and grows up as he walks, with his age and with what he learns.", "Runs in the browser, on desktop and mobile. Built with Three.js, no build step."],
    tags: "Live · Three.js · JavaScript", links: [["Walk it", "@story"], ["Code", "https://github.com/rodrigoromeroz/web-personal-journey"]] },
  { id: "notch", name: "Notch Sales", year: "2026", color: "#1f2a44", glyph: "M5 19v-6M10 19V9M15 19v-8M20 19V5",
    line: "Live sales performance against budget, in the MacBook notch.", shots: ["notch-sales-demo"],
    points: ["Shows at a glance how sales are tracking against budget, so nobody has to open a dashboard to know where the month stands.", "Current month by team, FTE against budget and year-to-date, one hover away.", "Native Swift app, built without Xcode."],
    tags: "In daily use · Swift · macOS · Internal tool, no public link", links: [] },
  { id: "sixth", name: "Sixth Sense in the notch", short: "Sixth Sense", year: "2026", color: "#6b4fa0", glyph: "M4 12h2M8 8v8M12 5v14M16 8v8M20 11v2",
    line: "John's voice assistant for the workday, one shortcut away in the MacBook notch. The notch app is my part.", shots: ["sixth-sense-notch", "sixth-sense-notch-collapsed", "sixth-sense-notch-mail"],
    points: ["Sixth Sense is John's tool, not mine: an open-source voice assistant he built. I only made the notch app, so I can use it without opening a browser.", "Click the notch or press ⌥ Space from any app and the panel drops down. Folding it keeps the conversation and the voice going.", "An orange dot in the notch shows when the microphone is on.", "Native Swift app, built without Xcode, and sent back to the project as a pull request."],
    tags: "In daily use · Swift · macOS · Screenshots with demo data", links: [["Pull request", "https://github.com/johnleonkab/sixth-sense/pull/4"]] },
  { id: "air", name: "Indoor Air App", year: "2026", color: "#1d7f63", glyph: "M4 9h10a2.500 2.500 0 1 0-2.500-2.500M4 13h14a2.500 2.500 0 1 1-2.500 2.500M4 17h7",
    line: "From handwritten field sheets to a finished client report, automatically.", shots: ["indoor-air-app-window"],
    points: ["Built for my aunt, who runs indoor environmental quality and HVAC hygiene inspections of buildings under the Spanish standard UNE 171330:2024.", "Converts raw readings, applies the acceptance criteria of each ventilation category and flags every point: compliant, above criterion or above limit.", "Generates the Excel workbook with tables and charts, and the client report from her own Word template.", "No backend: the Python report engine runs in the browser (Pyodide). Private by design."],
    tags: "In use · About 4 reports a month · Private app", links: [["Code", "https://github.com/rodrigoromeroz/indoor-air-quality-analysis-app"]] },
  { id: "clip", name: "Clipboard for Mac", short: "Clipboard", year: "2026", color: "#d08a24", glyph: "M9 5H6v15h12V5h-3M9 3.500h6v3H9zM9 11h6M9 15h4",
    line: "Your clipboard history on Ctrl + P, Spotlight-style.", shots: ["clipboard-for-mac-demo"],
    points: ["Keeps the last 50 things I copy, persistent across restarts.", "Ctrl + P opens a floating search window; type to filter, ⌘1–⌘9 to copy instantly."],
    tags: "Personal use · Swift · AppKit", links: [["Code", "https://github.com/rodrigoromeroz/portapapeles"]] },
  { id: "uni", name: "UniversIA", year: "2025", color: "#2f5fb3", glyph: "M3 9.500 12 5l9 4.500-9 4.500zM7 12v4.500c3 2.300 7 2.300 10 0V12",
    line: "An AI tutor trained on each school's own course content, available 24/7.", shots: ["universia-window"],
    points: ["The problem: students don't get the most out of generic AI, and few pay for the premium versions; teachers don't know how it can help in their day-to-day.", "An AI trained specifically on educational content by school, degree and year.", "Built a basic MVP for theory-based degrees (February 2025) for personal use, planning to market it later. Never did, for lack of time, but I still use it myself."],
    tags: "MVP · AI · Education", links: [] },
];
// x, y: position on the map (1600 × 1120)
export const cities = { Indianapolis: [244, 498], Porto: [1219, 539], Seville: [1278, 587], Paris: [1274, 354] };
export const bridges = [
  { city: "Indianapolis", place: "Indianapolis, Indiana", years: "2019 - 2020", title: "One year in the USA", teaser: "At 15, a school year far from home." },
  { city: "Seville", place: "Seville, Spain", years: "2021", title: "Sputnik Fellowship", teaser: "Back home in Seville. This is where the spark shows up." },
  { city: "Seville", place: "Seville, Spain", years: "2021 - 22", title: "Boom Tickets, the social app", teaser: "First company, at 17. Not everything on this bridge goes to plan." },
  { city: "Porto", place: "Porto, Portugal", years: "2022 - 24", title: "Boom Tickets, the SaaS", teaser: "Same company, a different product. This time, all in." },
  { city: "Seville", place: "Seville, Spain", years: "2024", title: "CoverExperiences", teaser: "The startup becomes a vertical inside a bigger company." },
  { city: "Paris", place: "Paris, France", years: "2025 - now", title: "Building the new Cover", teaser: "The target: a €1,000M company from Seville, Spain." },
  { city: null, place: "Still to find", years: "Next", title: "What's the next bridge?", teaser: "No map for this one." },
];

// ---------- objects: each one opens a sheet ----------
// row: [when, title, detail, { url, points, text, imgs, links }]
const A = "assets/talks/";
export const objects = {
  // own words, keep them as they are
  // the intro of the bridges is in index.html, inside the map
  seville: { title: "Sevilla", say: ["Born in Madrid, but raised here.", "For me, one of the most incredible cities in the world.", "I feel a deep sense of belonging to Spain, and I want to build big things here."] },
  // TODO: more writing and more oddities. With "blocks" (as in press) they become a list
  writing: { title: "Writing", say: ["Lately, writing down my thoughts."], soon: "First one coming soon." },
  odd: { title: "Only me?", say: ["Things I think only happen to me."], soon: "More coming soon.",
    votes: [["ants", "I was terrified of ants as a kid. To this day, I still don't know why."],
      ["diagonals", "When I walk, I'm constantly optimizing for the fastest route, cutting diagonals. Some of them put my safety at risk, haha."]] },
  about: { title: "About", img: "assets/portrait.jpg", open: "You can't compete with someone who has fun doing their work.", note: "Seville, Spain · Strategy & Operations",
    blocks: [["Love learning new things.", [
      ["17 yrs old", "Pre-AI", "", { text: "Built Boom Social, a social network for nightlife. It failed." }],
      ["18 yrs old", "", "", { text: "Pivoted into Boom Tickets (SaaS). Started Telecommunications Engineering, then dropped out to go all in." }],
      ["20 yrs old", "AI launch", "", { text: "Joined forces with CoverManager to launch its nightlife vertical. Scaled it to €30M GTV, EBITDA-positive in 8 months (now at €60M+)." }],
      ["21 yrs old", "AI - getting good", "", { text: "Led Strategic Projects to learn how a 300-person company operates and prepare CoverManager for the merger. Went back to university - my parents might see this ;)" }],
      ["22 yrs old", "AI is taking my job", "", { text: "Leading Strategy & Operations as CoverManager and Zenchef join forces: 36k+ clients, building the #1 hospitality software worldwide. Target: a €1,000M company from Seville, Spain." }]]]],
    close: "And the best part is that there's still so much to learn :)" },
  experience: { title: "Experience", blocks: [["", [
      ["Oct 2025 - Now", "Strategy & Operations Manager", "CoverManager · HTG · Seville", { points: ["Own strategy and operations after the CoverManager + Zenchef merger.", "Build and manage budgets and targets for the revenue teams.", "Turning around Southern Europe and LATAM markets: from 70% of target for 3 months to 110% in 2 months; record October 2026 in Spain (new ARR 2.2x, ARR per FTE 2.6x).", "Launched the new pricing model and led the go-to-market for new add-ons.", "Defined and executed the launch strategy for CoverManager's new core product (15,000+ customers).", "Defined and executed the European launch for CoverExperiences (nightlife vertical).", "Replicated CoverManager's Support, Onboarding and CX model across the group (7 markets)."] }],
      ["Jan 2025 - Oct 2025", "Strategic Projects Lead", "CoverManager · Seville", { points: ["Prepared CoverManager (bootstrapped) for its €350M+ acquisition by PSG and merger with Zenchef: PE reporting, data and business steering, revenue processes and revenue team structure.", "Redesigned Support, Onboarding and Customer Success across 4 markets (about 60 people).", "First-hour resolution up 21% and 24-hour resolution up 14%, while case volume grew 49%.", "Cut early churn (≤2 months) by 57% and onboarding no-shows by 64%.", "Built a specialised retention team: retained ARR per FTE up 3.8x.", "Grew CX upsell ARR 45% year on year; ARR per selling rep up 27%."] }],
      ["Jun 2024 - Jan 2025", "CoverExperiences Lead", "CoverManager · CoverExperiences · Seville", { points: ["Created and scaled the nightlife vertical to €30M GTV a year in the first 8 months, EBITDA-positive (now €60M).", "Onboarded tier-1 clients O Beach, Lío Ibiza and Starlite Marbella."] }],
      ["Jul 2021 - Jun 2024", "Co-Founder & CEO", "Boom Tickets (acqui-hired by CoverManager) · Seville", { points: ["Co-founded a nightlife social app at 17 and pivoted it in 2022 into a 360º B2B SaaS for nightclubs and venues.", "Moved to Porto for a month with my co-founder to open the Portuguese market.", "Accelerated by espacio_RES (Impulse III); joined CoverManager in June 2024 as its nightlife vertical."] }]]],
    ["Education", [
      ["In progress", "Bachelor's in Business Administration", "UNIR · Online"],
      ["2022 - 2024", "Telecommunications Engineering", "University of Seville · Dropped out for my company"],
      ["2019 - 2020", "School year in Indiana playing ⚽⚽", "Southport High School · Indianapolis, USA"]]]] },
  talks: { title: "Talks", open: "Talks, pitches and interviews.", blocks: [["", [
      ["", "Talking about my life", "Sputnik", { imgs: [[A + "sputnik-stage.jpg", "Rodrigo walking on stage while speaking"], [A + "sputnik-mi-vida.jpg", "Rodrigo on the Sputnik stage in front of a slide titled Mi vida"]] }],
      ["", "On the radio", "Canal Sur Radio", { imgs: [[A + "canal-sur-radio.jpg", "Rodrigo and his co-founder in a Canal Sur Radio studio with the host"]] }],
      ["", "Speaking to my old university's professors", "Rectorado · Universidad de Sevilla", { imgs: [[A + "rectorado-us.jpg", "View from the speaker's table over a full hall at the Universidad de Sevilla rectorate"]] }],
      ["", "Trying to help young people", "Curious Minds program", { imgs: [[A + "curious-minds.jpg", "Rodrigo speaking to a room of students at the Curious Minds program"]] }],
      ["", "Career orientation panel", "FCEYE · Jornadas de Orientación Profesional", { imgs: [[A + "fceye-panel.jpg", "Rodrigo taking part in a panel in front of students"]] }],
      ["", "Talking about Boom", "CaixaForum", { imgs: [[A + "boom-pitch.jpg", "Rodrigo on stage in front of a slide about what Boom Tickets offers"]] }],
      ["", "Others", "I like speaking at universities to help people my age. I usually give 2–3 talks a year at different universities.", { imgs: [[A + "university-talk.jpg", "Rodrigo giving a talk in a university classroom full of students"], [A + "ai-workshop.jpg", "Rodrigo co-hosting a live demo with an AI app builder on screen"]] }]]]] },
  recognition: { title: "Awards", blocks: [["", [
      ["2023", "Winner · European Innovation Academy", "Boom Tickets", { url: "https://inacademy.eu/" }],
      ["2023", "Winner · Santander X Explorer", "Entrepreneurs from 12 countries", { url: "https://explorerbyx.org/es" }],
      ["2022", "Winning team · Cepsa Innovation Challenge", "Cepsa · Hunger4Innovation", { url: "https://hunger4innovation.com/" }],
      ["2022", "Demo Day finalist (top 10 of 400)", "Andalucía Emprende"],
      ["2022", "Top 100 Young Entrepreneurs of Andalusia", "Andalucía Emprende"],
      ["2021", "National runner-up · ESIC Business Challenge", "ESIC"],
      ["2021", "Silver medal · ARCYTAN Science & Tech Olympiad", "ETSI, University of Seville · still in high school", { url: "https://etsi.us.es/en/future-students/arcytan" }],
      ["2021", "Winning team · Building Engineering Olympiad", "University of Granada · still in high school"],
      ["2020", "National Honor Society", "Southport High School · USA"],
      ["2020", "Sectional & Regional ⚽⚽ champion - first time in HS history", "IHSAA · Indiana, USA"]]]] },
  programs: { title: "Programs and fellowships", blocks: [["", [
      ["Community", "Exponential", "", { url: "https://www.goexponential.org/" }],
      ["Accelerator", "Impulse III", "espacio_RES", { url: "https://espaciores.org/" }],
      ["Fellow", "Sputnik Fellowship", "Fundación El Mundo Que Viene · 2021; later helped run seminars and events because it changed my life", { url: "https://321sputnik.com/" }],
      ["Program", "Líderes del Futuro", "Fundación Eduarda Justo", { url: "https://fundacioneduardajusto.es/seminario-lideres-del-futuro/" }],
      ["Incubator", "Andalucía Emprende", ""]]]] },
  press: { title: "Press", blocks: [["", [
      ["Interview", "«Uno de mis sueños es convertirme en mentor para jóvenes emprendedores»", "Tribuna de Andalucía", { url: "https://www.tribunadeandalucia.es/actualidad/6678/rodrigo-romero-boomtickets-uno-de-mis-suenos-es-convertirme-en-mentor-para-jovenes-emprendedores/" }],
      ["Podcast", "Territorio Nómada - Boom Tickets", "Spotify", { url: "https://open.spotify.com/show/6yxRRzFKgc3SRSyN1N51nF" }],
      ["Article", "US students stand out internationally with their startup", "Diario de Sevilla", { url: "https://www.diariodesevilla.es/sevilla/alumnos-US-despuntan-internacional-propuesta_0_1825018061.html" }]]]] },
  lessons: { title: "What I've learned so far", list: ["To be the best, stick to the best.", "Build things.", "Trying and failing beats not trying at all.", "Find what you love and, if you're going to try, go all in.", "Work hard with people you can learn from early on: it compounds for the rest of your career.", "You're the average of the 5 people around you. Take care of your circle.", "Believe in the extraordinary.", "Life is for the bold."] },
  beyond: { title: "Random stuff", points: ["Competitive midfielder; turned down US college soccer scholarships to keep building Boom. Real Madrid fan.", "Skiing.", "Every year I pick 4 topics and go deep for 3 months on each: magic, elite military teams, space, mental math...", "Yearly review: I look back at the last year and define where I want this year's Rodrigo to be.", "Passionate about the human mind and personalities (Enneagram).", "I don't drink coffee. Pure stubbornness."] },
  people: { title: "People who had a huge impact in my life", blocks: [["", [
      ["", "My family", "Dad, Mom, Carlota and Álvaro."],
      ["", "Jose", "The friend who pushes me to be better every day.", { links: [["LinkedIn", "https://www.linkedin.com/in/jose-luis-garcia-del-rio/"], ["X", "https://x.com/joseldelriver"]] }],
      ["", "Juan Martínez-Barea", "Founder of Sputnik. The person who will get Andalusia into the best places in the world.", { links: [["LinkedIn", "https://www.linkedin.com/in/juanbarea"]] }],
      ["", "John", "My business partner and teammate.", { links: [["LinkedIn", "https://www.linkedin.com/in/john-nicolas-leon-kabarity/"], ["X", "https://x.com/JLKab02"]] }],
      ["", "Jose Antonio", "Founder of CoverManager. The first person who gave me a big opportunity.", { links: [["LinkedIn", "https://www.linkedin.com/in/joseaperezmoral/"]] }],
      ["", "Guli", "Founder of Exponential. The person who will create the Spanish Mafia of builders.", { links: [["LinkedIn", "https://www.linkedin.com/in/imorenopubul"], ["X", "https://x.com/gulimoreno"], ["Web", "https://www.gulipad.com/"]] }]]]] },
  contact: { title: "Contact", big: [["Email", "rodrigoromerozamorano@gmail.com", "mailto:rodrigoromerozamorano@gmail.com"], ["LinkedIn", "rodrigo-romero-zamorano", "https://www.linkedin.com/in/rodrigo-romero-zamorano/"], ["X", "@rodrigoromeroz", "https://x.com/rodrigoromeroz"], ["GitHub", "rodrigoromeroz", "https://github.com/rodrigoromeroz"]] },
};

// photos on the strings, top to bottom and left to right: file in assets/memories and description for screen readers.
// Same order as room/scene/textures/memories.html
export const photos = [
  ["09", "Placeholder photo 09"], ["14", "Placeholder photo 14"], ["12", "Placeholder photo 12"], ["01", "Placeholder photo 01"],
  ["10", "Placeholder photo 10"], ["15", "Placeholder photo 15"], ["06", "Placeholder photo 06"], ["08", "Placeholder photo 08"],
  ["03", "Placeholder photo 03"], ["13", "Placeholder photo 13"], ["16", "Placeholder photo 16"], ["07", "Placeholder photo 07"], ["11", "Placeholder photo 11"],
  ["02", "Placeholder photo 02"], ["04", "Placeholder photo 04"], ["17", "Placeholder photo 17"], ["05", "Placeholder photo 05"],
];

// "Agent" view: which .md file each object opens: [name, what it is for (shown in llms.txt)].
// scripts/build-md.mjs writes the .md files and llms.txt from these same texts: don't edit them by hand. The photos have no file
export const files = {
  about: ["about", "Who I am, year by year since 17."], experience: ["experience", "Roles, results and education."], mac: ["projects", "Things I build in my own time, with links to the code."],
  map: ["bridges", "My story as seven bridges, from 15 to today."], talks: ["talks", "Talks, pitches and interviews."], recognition: ["awards", "Awards and competitions."], programs: ["programs", "Programs, fellowships and communities."],
  press: ["press", "Interviews, podcasts and articles."], lessons: ["lessons", "What I've learned so far."], people: ["people", "People who had a huge impact in my life."], writing: ["writing", "What I write."],
  beyond: ["random-stuff", "Soccer, skiing, yearly topics and no coffee."], odd: ["only-me", "Things I think only happen to me."], seville: ["sevilla", "Where I'm from."], contact: ["contact", "Email, LinkedIn, X and GitHub."],
};
