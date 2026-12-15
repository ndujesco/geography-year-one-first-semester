/* The first-semester 100L courses. Topic content lives in data/<file>.js and
   is fetched the first time a course is opened. `group` decides which block
   of the home page a course sits in. */
/* Address of the upload Worker (upload-worker/). Empty until it is deployed;
   the Upload page then says uploads are not switched on yet. */
var UPLOAD_API = 'https://gry100-uploads.ugopeter26.workers.dev';

var COURSES = [
  { code: 'GRY111', label: 'GRY 111', file: 'gry111', n: 12, group: 'core',
    name: 'Introduction to Physical Geography',
    blurb: 'The earth as a planet, its rocks, atmosphere, water and life — and the weathering, rivers and wind that carve its landforms.' },
  { code: 'GRY114', label: 'GRY 114', file: 'gry114', n: 10, group: 'core', formulas: true,
    name: 'Introductory Mathematics for Geographers',
    blurb: 'Bearings, number systems, indices and logs, equations, latitude–longitude time and distance, and trigonometry — with worked examples.' },
  { code: 'GRY116', label: 'GRY 116', file: 'gry116', n: 12, group: 'core',
    name: 'Introduction to Human Geography',
    blurb: 'The cultural landscape, determinism versus possibilism, spatial organisation, the ecumene, population density, settlements and urbanisation.' },
  { code: 'GRY122', label: 'GRY 122', file: 'gry122', n: 7, group: 'core',
    name: 'Introduction to Environmental Science',
    blurb: 'The environment and resources, approaches to environmental science, the four spheres, the layers of the atmosphere, and sustainable development.' },
  { code: 'GRY139', label: 'GRY 139', file: 'gry139', n: 8, group: 'core',
    name: 'Geography of Lagos State',
    blurb: 'Lagos from Eko to megacity: history, administration, physical setting, people, industry, transport, markets and housing.' },
  { code: 'MAPS', label: 'Map work', file: 'maps', n: 5, group: 'core', formulas: true,
    name: 'Maps, Graphs & Map Interpretation',
    blurb: 'The practical lectures: what a map is, scale and aerial photographs, statistical graphs, reading human features and spatial pattern.' },
  { code: 'ENG', label: 'GST · English', file: 'eng', n: 10, group: 'gst',
    name: 'Use of English',
    blurb: 'Listening and note-taking, English sounds, stress and intonation, reading, comprehension and summary, writing, grammar and the library.' },
  { code: 'PHL', label: 'GST · Philosophy', file: 'phl', n: 9, group: 'gst',
    name: 'Philosophy & Logic',
    blurb: 'What philosophy is, its history, metaphysics, epistemology, ethics, logic, the laws of thought, fallacies and the philosophy of science.' },
  { code: 'SOC112', label: 'SOC 112', file: 'soc112', n: 9, group: 'elective',
    name: 'Introduction to Anthropology',
    blurb: 'Anthropology and its branches, research methods, human evolution, theories of culture, marriage, kinship, economy and political order.' },
  { code: 'MAS111', label: 'MAS 111', file: 'mas111', n: 8, group: 'elective',
    name: 'Introduction to Mass Communication',
    blurb: 'Communication and mass communication, its elements and functions, types, models, theories, media philosophies, the media and regulators.' }
];

var GROUPS = [
  { id: 'core', title: 'Geography courses',
    blurb: 'The department’s own first-semester courses. A “This semester” label means the notes follow this semester’s slides; the rest come from earlier materials in the NAGS drive.' },
  { id: 'gst', title: 'General studies',
    blurb: 'The GST courses every 100L student sits.' },
  { id: 'elective', title: 'Electives',
    blurb: 'The outside-department courses in the NAGS folders — take the one(s) on your registration.' }
];
