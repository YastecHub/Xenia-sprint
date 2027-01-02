/** Original figures drawn for the handwritten notes, by course and lesson. */
const BASE: Record<string, { name: string; caption: string }[]> = {
  "CHM 102|Introduction to organic chemistry": [{"name": "nf-org-intro-1", "caption": "Carbon forms single, double and triple bonds, chains and rings"}, {"name": "nf-org-intro-2", "caption": "Reactive intermediates from bond breaking"}],
  "CHM 102|Purification, analysis and nomenclature": [{"name": "nf-org-groups-1", "caption": "Functional groups and how they are named"}],
  "CHM 102|Nomenclature in depth": [{"name": "nf-org-naming-1", "caption": "Number the longest chain so substituents get the lowest numbers"}],
  "CHM 102|Isomerism in depth": [{"name": "nf-org-iso-1", "caption": "Structural, geometrical and optical isomers"}],
  "CHM 102|Stereochemistry and reaction mechanisms": [{"name": "nf-org-iso-2", "caption": "Structural, geometrical and optical isomers"}],
  "CHM 102|Reaction mechanisms in depth": [{"name": "nf-org-mech-1", "caption": "Substitution, elimination and addition"}],
  "CHM 102|Alkanes: reactions and mechanisms": [{"name": "nf-org-hydro-1", "caption": "Alkanes, cycloalkanes, alkenes and alkynes"}, {"name": "nf-org-alkane-1", "caption": "Free radical halogenation and cracking"}],
  "CHM 102|Alkanes, alkenes and alkynes": [{"name": "nf-org-hydro-2", "caption": "Alkanes, cycloalkanes, alkenes and alkynes"}],
  "CHM 102|Alkenes: reactions and polymers": [{"name": "nf-org-alkene-1", "caption": "Addition and oxidation of the double bond"}],
  "CHM 102|Alkynes and their reactions": [{"name": "nf-org-alkyne-1", "caption": "Reactions of the triple bond"}],
  "CHM 102|Alcohols in depth": [{"name": "nf-org-alcohol-1", "caption": "Primary, secondary and tertiary alcohols, phenol and ethers"}, {"name": "nf-org-alcohol-3", "caption": "Oxidation and dehydration"}],
  "CHM 102|Alcohols and ethers": [{"name": "nf-org-alcohol-2", "caption": "Primary, secondary and tertiary alcohols, phenol and ethers"}],
  "CHM 102|Ethers and epoxides": [{"name": "nf-org-ether-1", "caption": "Open, cyclic and crown ethers"}],
  "CHM 102|Aromatic compounds": [{"name": "nf-org-arom-1", "caption": "Benzene and its common derivatives"}, {"name": "nf-org-arom-2", "caption": "Electrophilic substitution of benzene"}],
  "CHM 102|Carbonyl compounds": [{"name": "nf-org-carbonyl-1", "caption": "Aldehydes and ketones"}, {"name": "nf-org-carbonyl-2", "caption": "Nucleophilic addition and reduction"}],
  "CHM 102|Carboxylic acids": [{"name": "nf-org-acid-1", "caption": "Acids and their derivatives"}],
  "CHM 102|Amines and diazonium salts": [{"name": "nf-org-amine-1", "caption": "Amines and the diazonium ion"}],
  "CHM 102|Alkyl halides": [{"name": "nf-org-halide-1", "caption": "Primary, secondary and tertiary alkyl halides"}],
  "CHM 102|Carbon and its bonding": [{"name": "nf-org-carbon-1", "caption": "sp3, sp2 and sp carbon"}],
  "CHM 102|Carbohydrate chemistry": [{"name": "nf-org-carb-1", "caption": "Sugars"}],
  "CHM 102|Lipids proteins and polymers chemistry": [{"name": "nf-org-bio-1", "caption": "Fats, amino acids and polymer units"}],
  "CHM 102|Natural products and heterocycles": [{"name": "nf-org-natural-1", "caption": "Heterocycles and natural products"}],
  "CHM 102|Organic chemistry in industry and environment": [{"name": "nf-org-industry-1", "caption": "Everyday industrial organics"}],
  "BIO 101|Ecology": [{"name": "nf-bio-eco", "caption": "Parts of an ecosystem"}, {"name": "nf-bio-nitrogen", "caption": "The nitrogen cycle"}],
  "BIO 101|Animal reproduction and development": [{"name": "nf-bio-develop", "caption": "From fertilisation to organs"}],
  "BIO 102|Features of the animal kingdom": [{"name": "nf-bio-symmetry", "caption": "Symmetry and body cavity"}],
  "CHM 101|Acids, bases, salts and redox": [{"name": "nf-chm-acid", "caption": "Acids, bases and redox"}],
  "GST 111|Listening and speaking skills": [{"name": "nf-gst-listen", "caption": "Listening and speaking"}],
  "GST 111|Grammar and vocabulary": [{"name": "nf-gst-grammar", "caption": "From words to sentences"}],
  "GST 111|Reading skills": [{"name": "nf-gst-reading", "caption": "The SQ3R study method"}],
  "GST 111|Writing skills and the style manual": [{"name": "nf-gst-writing", "caption": "Building an essay"}],
  "GST 112|Culture and society": [{"name": "nf-gst-culture", "caption": "What culture is made of"}],
  "GST 112|Religion and political culture": [{"name": "nf-gst-religion", "caption": "Faiths and their routes"}],
  "GST 112|Gender, labour, economy and the diaspora": [{"name": "nf-gst-gender", "caption": "Gender, work and economy"}],
  "MTH 101|Binomial theorem and complex numbers": [{"name": "nf-mth-pascal", "caption": "Pascal's triangle"}, {"name": "nf-mth-argand", "caption": "The Argand diagram"}],
  "MTH 101|Circles": [{"name": "nf-mth-circle", "caption": "A circle: (x - 2)^2 + (y - 1)^2 = 9"}],
  "MTH 101|Mathematical induction": [{"name": "nf-mth-induction", "caption": "Induction seen with dots"}],
  "PCY 101|Orientation to pharmacy": [{"name": "nf-pcy-orient", "caption": "The pharmacist's role"}],
  "PCY 101|History of pharmacy: ancient times": [{"name": "nf-pcy-history", "caption": "Early pharmacy in order"}],
  "PCY 101|Evolution of the profession and its disciplines": [{"name": "nf-pcy-disciplines", "caption": "The pharmaceutical sciences"}],
  "PCY 101|Pharmacy in Nigeria: the early years": [{"name": "nf-pcy-nigeria", "caption": "Pharmacy in Nigeria"}],
  "PHY 103|First law of thermodynamics": [{"name": "nf-phy-pv", "caption": "Processes on a PV diagram"}],
  "ZOO 101|The kidney and homeostasis": [{"name": "nf-zoo-nephron", "caption": "Through the nephron"}, {"name": "nf-zoo-homeo", "caption": "A negative feedback loop"}],
  "ZOO 101|Body organisation and tissues": [{"name": "nf-zoo-levels", "caption": "Levels of organisation"}, {"name": "nf-zoo-epithelium", "caption": "The four basic tissues"}],
  "MTH 102|Functions, graphs and limits": [{"name": "nf-m2-limit", "caption": "A limit: (x^2 - 1)/(x - 1) as x nears 1"}],
  "MTH 102|Differentiation": [{"name": "nf-m2-tangent", "caption": "The derivative is the gradient of the tangent"}],
  "MTH 102|Applications of differentiation": [{"name": "nf-m2-turning", "caption": "Turning points of y = x^3 - 3x"}],
  "MTH 102|Integration": [{"name": "nf-m2-area", "caption": "A definite integral is an area"}],
  "MTH 102|Limits at infinity": [{"name": "nf-m2-infinity", "caption": "y = (2x + 1)/(x - 1) levels off at 2"}],
  "MTH 102|Continuity": [{"name": "nf-m2-continuity", "caption": "A vertical asymptote breaks the curve"}],
  "MTH 102|Product and quotient rules": [{"name": "nf-m2-rules", "caption": "Differentiation rules"}],
  "MTH 102|Derivatives from first principles": [{"name": "nf-m2-firstp", "caption": "The chord becomes the tangent"}],
};

// Further figures live one file per course in lib/noteFigures/, so several people can add them without clashing.
import bio101 from "./noteFigures/BIO101.json"; import bio102 from "./noteFigures/BIO102.json"; import chm101 from "./noteFigures/CHM101.json"; import chm102 from "./noteFigures/CHM102.json";
import mth101 from "./noteFigures/MTH101.json"; import mth102 from "./noteFigures/MTH102.json"; import pcy101 from "./noteFigures/PCY101.json"; import phy101 from "./noteFigures/PHY101.json";
import phy102 from "./noteFigures/PHY102.json"; import phy103 from "./noteFigures/PHY103.json"; import phy104 from "./noteFigures/PHY104.json"; import zoo101 from "./noteFigures/ZOO101.json";
import zoo102 from "./noteFigures/ZOO102.json"; import cos101 from "./noteFigures/COS101.json"; import gst111 from "./noteFigures/GST111.json"; import gst112 from "./noteFigures/GST112.json";
import ana201a from "./noteFigures/ANA201a.json";
import ana201b from "./noteFigures/ANA201b.json";
import ana203 from "./noteFigures/ANA203.json";
import ana205 from "./noteFigures/ANA205.json";
import bch201 from "./noteFigures/BCH201.json";
import bch203 from "./noteFigures/BCH203.json";
import bch205 from "./noteFigures/BCH205.json";
import bch209 from "./noteFigures/BCH209.json";
import phs201a from "./noteFigures/PHS201a.json";
import phs201b from "./noteFigures/PHS201b.json";
import phs203 from "./noteFigures/PHS203.json";
import phs205 from "./noteFigures/PHS205.json";
import bio001 from "./noteFigures/BIO001.json";
import bio002 from "./noteFigures/BIO002.json";
import bio003 from "./noteFigures/BIO003.json";
import bio004 from "./noteFigures/BIO004.json";
import bio005 from "./noteFigures/BIO005.json";
import chm001 from "./noteFigures/CHM001.json";
import chm002 from "./noteFigures/CHM002.json";
import chm003 from "./noteFigures/CHM003.json";
import chm004 from "./noteFigures/CHM004.json";
import chm005 from "./noteFigures/CHM005.json";
import mat001 from "./noteFigures/MAT001.json";
import mat002 from "./noteFigures/MAT002.json";
import mat003 from "./noteFigures/MAT003.json";
import mat004a from "./noteFigures/MAT004A.json";
import mat004b from "./noteFigures/MAT004B.json";
import phy001 from "./noteFigures/PHY001.json";
import phy002 from "./noteFigures/PHY002.json";
import phy003 from "./noteFigures/PHY003.json";
import phy004 from "./noteFigures/PHY004.json";
import bioutme from "./noteFigures/BIOUTME.json";
import chmutme from "./noteFigures/CHMUTME.json";
import engutme from "./noteFigures/ENGUTME.json";
import mthutme from "./noteFigures/MTHUTME.json";
import phyutme from "./noteFigures/PHYUTME.json";
import ana202a from "./noteFigures/ANA202a.json";
import ana202b from "./noteFigures/ANA202b.json";
import ana204 from "./noteFigures/ANA204.json";
import ana206 from "./noteFigures/ANA206.json";
import ana208 from "./noteFigures/ANA208.json";
import bch204 from "./noteFigures/BCH204.json";
import bch208 from "./noteFigures/BCH208.json";
import phs202 from "./noteFigures/PHS202.json";
import phs204 from "./noteFigures/PHS204.json";
import phs206 from "./noteFigures/PHS206.json";
import phs208 from "./noteFigures/PHS208.json";
import bch201a from "./noteFigures/BCH201a.json";
import bch201b from "./noteFigures/BCH201b.json";
import bch201c from "./noteFigures/BCH201c.json";
import pio201a from "./noteFigures/PIO201a.json";
import pio201b from "./noteFigures/PIO201b.json";
import pio212 from "./noteFigures/PIO212.json";
import pio214 from "./noteFigures/PIO214.json";
import pio216 from "./noteFigures/PIO216.json";
import ent211 from "./noteFigures/ENT211.json";
import nsc213 from "./noteFigures/NSC213.json";
import phy201 from "./noteFigures/PHY201.json";
import mcb221 from "./noteFigures/MCB221.json";
import rad201 from "./noteFigures/RAD201.json";
type Fig = { name: string; caption: string }[];
export const NOTE_FIGURES: Record<string, Fig> = (() => {
  const out: Record<string, Fig> = { ...BASE };
  for (const f of [bio101, bio102, chm101, chm102, mth101, mth102, pcy101, phy101, phy102, phy103, phy104, zoo101, zoo102, cos101, gst111, gst112,
    ana201a, ana201b, ana203, ana205, bch201, bch203, bch205, bch209, phs201a, phs201b, phs203, phs205, bio001, bio002, bio003, bio004, bio005, chm001, chm002, chm003, chm004, chm005, mat001, mat002, mat003, mat004a, mat004b, phy001, phy002, phy003, phy004, bioutme, chmutme, engutme, mthutme, phyutme,
    ana202a, ana202b, ana204, ana206, ana208, bch204, bch208, phs202, phs204, phs206, phs208, bch201a, bch201b, bch201c, pio201a, pio201b, pio212, pio214, pio216, ent211, nsc213, phy201, mcb221, rad201] as Record<string, Fig>[]) for (const [k, v] of Object.entries(f)) out[k] = [...(out[k] ?? []), ...v.filter((x) => !(out[k] ?? []).some((y) => y.name === x.name))];
  return out;
})();
