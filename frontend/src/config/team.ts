// frontend/src/config/team.ts — Le duo (Baptiste et Enzo) : une seule source pour À propos, pied de page et README
/*
 * Règles : prénoms et pseudos seulement, jamais de nom de famille ; pas le nom de l'entreprise
 * d'alternance de Baptiste ni sa ville ; RIEN d'inventé. Une information absente reste vide et
 * la carte s'adapte. Les infos d'Enzo viennent de sa fiche (issue n° 13) : seuls son pseudo et
 * son portfolio y sont remplis pour l'instant.
 */

export type MemberLink = { label: string; href: string };

export type Member = {
  id: "baptiste" | "enzo";
  name: string;
  alias: string;
  /** Rôle dans le binôme. */
  role: string;
  /** Titre affiché par la personne elle-même (portfolio), ou null. */
  title: string | null;
  /** Deux phrases au plus ; vide si la personne n'a rien fourni. */
  bio: string[];
  skills: string[];
  /** Ce qu'il a fait sur WavesFinder : rempli en fin de projet, à partir des vrais commits. */
  contributions: string[];
  links: MemberLink[];
  /** Photo fournie, sinon monogramme. */
  photo: string | null;
  accent: "orange" | "violet";
};

export const team: Member[] = [
  {
    id: "baptiste",
    name: "Baptiste",
    alias: "Yexo",
    role: "Membre B · Front, Visuel & Doc",
    title: null,
    bio: [
      "Alternant gestionnaire d'infrastructures informatiques au sein d'une DSI, et monteur vidéo (edits Valorant) sur TikTok sous @yexofps.",
      "Créateur de Yexound, le prototype solo dont WavesFinder est la refonte à deux.",
    ],
    skills: [],
    contributions: [],
    links: [
      { label: "Portfolio", href: "https://yexofps.org" },
      { label: "TikTok", href: "https://www.tiktok.com/@yexofps" },
      { label: "GitHub", href: "https://github.com/Yexo0" },
    ],
    photo: null,
    accent: "orange",
  },
  {
    id: "enzo",
    name: "Enzo",
    alias: "DAMIOSKI",
    role: "Membre A · Back, Data & Ops",
    title: "Développeur web / Technicien réseaux informatiques",
    bio: [],
    skills: [],
    contributions: [],
    links: [{ label: "Portfolio", href: "https://portfolio.damioski.de" }],
    photo: null,
    accent: "violet",
  },
];
