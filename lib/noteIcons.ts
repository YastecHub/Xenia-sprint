/** Which drawn concept icon (private-assets/fonts/i-<name>.png, made by tools/note-icons.mjs) stands for a piece of text. */
const RULES: [string, string][] = [
  // cell parts
  ["mitochondri|cristae|oxidative phosphorylation", "mitochondrion"], ["rough endoplasmic|rough er\\b|\\brer\\b", "rer"], ["smooth endoplasmic|smooth er\\b|\\bser\\b|endoplasmic", "ser"], ["golgi", "golgi"],
  ["lysosom|peroxisom|autophag|phagolysosom", "lysosome"], ["ribosom|translation|\\brrna\\b", "ribosome"], ["membrane|phospholipid|bilayer|transport protein|ion channel|osmosis", "membrane"], ["chloroplast|thylakoid|chlorophyll", "chloroplast"],
  ["vacuole|turgor", "vacuole"], ["chromosom|chromatid|mitosis|meiosis|karyotype|centromere", "chromosome"], ["nucle(us|olus|ar envelope|ar pore)|chromatin", "nucleus"], ["neuron|neurone|axon|dendrite|synap|nerve|myelin|plexus|ganglion|reflex arc", "neuron"],
  // body
  ["action potential|depolari|\\becg\\b|cardiac cycle|heart rate|rhythm", "heartbeat"], ["heart|cardiac|atri(um|al)|ventric|myocard|coronary", "heart"], ["lung|alveol|bronch|respirat|breathing|trachea|pleura|ventilation", "lungs"], ["kidney|renal|nephron|glomerul|tubul|urea\\b", "kidneys"],
  ["urinary bladder|urine|micturi", "bladder"], ["brain|cerebr|cerebell|cortex|hypothalam|medulla oblongata|memory", "brain"], ["stomach|gastric|pepsin", "stomach"], ["liver|hepat|bile", "liver"], ["intestin|duoden|ileum|jejun|colon\\b|villi|absorption", "intestine"],
  ["pancrea|insulin|glucagon", "pancreas"], ["thyroid|thyroxine|parathyroid", "thyroid"], ["spleen|splenic", "spleen"], ["lymph|antibod|immun|leucocyte|leukocyte|white cell|white blood", "lymph"], ["tooth|teeth|enamel|dentine|dental", "tooth"],
  ["eye|retina|vision|cornea|optic", "eye"], ["\\bear\\b|cochlea|hearing|auditory", "ear"], ["red cell|red blood|erythro|ha?emoglobin|platelet|blood cell", "blood"], ["arter|vein|venous|capillar|vessel|circulation", "vessel"], ["blood|plasma|coagul|haemorrhage", "drop"],
  ["muscle|sarcomere|actin|myosin|flexor|extensor|abductor|adductor|tendon", "muscle"], ["skull|cranial|cranium", "skull"], ["bone|femur|tibia|fibula|humerus|radius|ulna|clavicle|scapula|fracture|ossif|cartilage|joint|ligament|vertebra|rib\\b", "bone"], ["skeleton|skeletal", "skeleton"],
  ["\\bhand\\b|wrist|finger|carpal|thumb|palm", "hand"], ["\\bfoot\\b|ankle|toe\\b|tarsal|plantar|gait", "foot"], ["embryo|fetus|foetus|placenta|pregnan|birth|blastocyst|trimester|neonat", "baby"], ["ovum|oocyte|egg|sperm|gamete|zygote|ovulation|fertili[sz]|reproduc", "egg"],
  ["\\bdna\\b|\\brna\\b|gene\\b|genes\\b|genetic|allele|heredit|transcription|replication|codon|mutation|inherit", "dna"], ["enzyme|catalys|substrate|active site|coenzyme", "enzyme"], ["glucose|sugar|carbohydrate|glycogen|starch|glycoly|saccharide", "sugar"],
  ["bacteri|microorganism|prokaryot|antibiotic", "bacteria"], ["virus|viral|\\bhiv\\b", "virus"], ["vaccin|injection", "syringe"], ["drug|dose|medicine|pharmac|therapy|treatment", "pill"], ["protein|amino acid|lipid|fatty acid|cholesterol|steroid|triglyceride|hormone|receptor", "molecule"],
  ["microscop|histolog|stain(ing)?\\b|tissue|epitheli", "microscope"], ["digest|nutri|diet|vitamin|food|feeding", "food"], ["\\bcells?\\b|organelle|cytoplasm|cytoskelet", "cell"],
  // living things
  ["photosynthe|leaf|leaves|stomata|transpiration", "leaf"], ["seed|germinat|embryo sac", "seed"], ["flower|pollen|pollination|angiosperm", "flower"], ["plant|root\\b|shoot|xylem|phloem|botan", "sprout"], ["tree|forest|wood\\b", "tree"],
  ["fish|pisces|gill", "fish"], ["bird|aves|feather", "bird"], ["insect|arthropod|cockroach|housefly|parasite|worm|vector\\b(?=.*disease)", "bug"], ["mammal|animal|vertebrate|chordate", "paw"], ["ecosystem|ecology|environment|biome|habitat|pollution|climate|soil|rock", "earth"],
  ["population|community|society|government|people", "people"], ["evolution|adaptation|variation|natural selection", "steps"], ["cycle|recycl|feedback|homeosta", "recycle"],
  // physics and chemistry
  ["radioactiv|half-life|decay|radiation|isotope|fission|fusion|x-ray", "radiation"], ["atom|electron|proton|neutron|orbital|shell\\b|quantum|photon", "atom"], ["molecul|bond\\b|bonding|covalent|ionic|compound|organic|alkane|alkene|alkyne|alcohol|ester|polymer|hydrocarbon|benzene", "molecule"],
  ["acid|base\\b|alkali|\\bph\\b|titrat|indicator|salt\\b|reaction|oxidation|reduction|redox|solution|solubil|equilibri|mole\\b|concentration", "flask"], ["gas\\b|gases|boyle|charles|vapour|pressure", "gas"], ["water|liquid|fluid|hydra|moisture|humid", "water"],
  ["heat|temperature|therm|calor|boil|melt|latent|expansion", "heat"], ["combust|fuel|flame|burn|exotherm", "fire"], ["magnet|induction|flux|solenoid|transformer", "magnet"], ["current|circuit|resist|ohm|capacit|diode|semiconduct", "circuit"], ["electric|charge|voltage|potential difference|power|energy|work done", "bolt"],
  ["wave|sound|frequency|amplitude|oscillat|vibrat|harmonic|pendulum", "wave"], ["light|lens|mirror|refract|reflect|optic|prism", "bulb"], ["solar|sun\\b|star|astro|gravitation|planet|satellite|space", "sun"], ["projectile|rocket|momentum|impulse|collision", "rocket"],
  ["velocity|speed|acceleration|motion|kinematic", "speed"], ["force|newton|friction|tension|moment|torque|equilibrium of|lever|machine", "weight"], ["mass\\b|weight|density|upthrust|buoyan", "weight"], ["time|period|rate\\b", "clock"], ["length|measure|unit|dimension|error|vernier|micrometer", "ruler"], ["circular|rotation|angular|spin", "spin"],
  // maths
  ["integra|summation|series|sequence|progression", "sigma"], ["differentia|derivative|function|limit|logarithm|indices|equation|polynomial|quadratic|algebra", "fx"], ["trigonometr|angle|triangle|sine|cosine|tangent", "angle"], ["vector|scalar|line\\b|gradient|coordinate", "vector"], ["matri[xc]|determinant", "matrix"],
  ["probability|permutation|combination|random", "dice"], ["statistic|mean\\b|median|mode\\b|variance|deviation|graph|data", "chart"], ["percent|ratio|proportion|interest|fraction", "percent"], ["set\\b|sets\\b|geometry|circle|polygon|solid|area|volume|shape", "shapes"], ["number|arithmetic|calculat|base two", "calc"],
  // english and study
  ["vowel|consonant|phonetic|stress|intonation|pronunci|speech|oral|dialogue|conversation", "speech"], ["noun|verb|adjective|adverb|pronoun|preposition|grammar|tense|clause|phrase|sentence|word|spelling|punctuation|synonym|antonym|register|idiom", "letters"], ["comprehension|summary|essay|passage|reading|literature|writing|library", "book"],
  ["money|market|econom|trade|cost", "money"], ["danger|disorder|disease|injury|damage|syndrome|palsy|lesion|paralysis|cancer|infection|failure|toxi", "warning"], ["protect|defen[cs]e|barrier|support", "shield"], ["control|regulat|system|mechanism|process", "gear"], ["connect|junction|relation|link|attach", "link"], ["exam|question|test|aim|objective|goal", "target"],
];
const MATCH = RULES.map(([re, icon]) => [new RegExp(`(?:^|[^a-z])(?:${re})`, "i"), icon] as const);
const SUBJECT: [RegExp, string][] = [[/bio/i, "cell"], [/chem|bch/i, "flask"], [/phy(?!siol)|^phy \d/i, "atom"], [/math|mth|mat \d/i, "fx"], [/eng|gns|use of/i, "book"], [/^ana/i, "skeleton"], [/^phs/i, "heartbeat"]];

/** Every icon the text mentions, the one mentioned first coming first. */
export function iconsIn(text: string): string[] {
  const hits: { icon: string; at: number; rank: number }[] = [];
  MATCH.forEach(([re, icon], rank) => { const m = re.exec(text); if (m) hits.push({ icon, at: m.index, rank }); });
  return [...new Set(hits.sort((a, b) => a.at - b.at || a.rank - b.rank).map((h) => h.icon))];
}
/** The best icon for the first of these texts that names something; null when none does. */
export function iconFor(...texts: string[]): string | null {
  for (const t of texts) { const hit = MATCH.find(([re]) => re.test(t)); if (hit) return hit[1]; }
  return null;
}
export const subjectIcon = (module: string) => SUBJECT.find(([re]) => re.test(module))?.[1] ?? "bulb";
