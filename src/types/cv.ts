// Schema of public/cv.json as exported by CV_Generator (scripts/build.py -> output/cv.json).
import raw from '../../public/cv.json';

export interface Highlight { text: string; label?: string; variants?: string[]; featured?: boolean }
export interface Basics {
  name: string; headline: string; email: string; linkedin: string; github: string;
  location: string; summary: string;
}
export interface Work {
  company: string; role: string; location: string; period: string;
  highlights: Highlight[]; skills?: string[];
}
export interface Education {
  institution: string; degree: string; location: string; period: string;
  thesis?: string; coursework?: string; honors?: string;
}
export interface SkillGroup { category: string; value: string }
export interface Project {
  name: string; description: string; tags?: string[]; github?: string; demo?: string;
}
export interface CV {
  basics: Basics; work_experience: Work[]; education: Education[];
  skills: SkillGroup[]; projects: Project[]; meta: { last_update?: string };
}

type Loose = Record<string, any>;
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);
const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

// Tech terms picked out of experience bullets, since cv.json has no per-job tags.
const TECH = ['scSE-U-Net', 'ViT', 'DINO', 'LoRA', 'VPT', 'ONNX', 'INT8', 'OpenCV', 'Streamlit',
  'PyTorch', 'Hough Transform', 'Docker', 'Kubernetes', 'MLOps', 'Machine Learning'];

export function techTags(w: Work): string[] {
  if (w.skills?.length) return w.skills;
  const text = w.highlights.map((h) => h.text).join(' ');
  return TECH.filter((t) => text.includes(t));
}

export const splitList = (s = '') =>
  s.split(/\s*[|,]\s*/).map((x) => x.trim().replace(/\.$/, '')).filter(Boolean);

function normalize(d: Loose): CV {
  const b: Loose = d.basics ?? {};
  return {
    basics: {
      name: str(b.name, 'Alberto Provenzano'),
      headline: str(b.headline, 'Machine Learning Engineer'),
      email: str(b.email),
      linkedin: str(b.linkedin),
      github: str(b.github, 'https://github.com/prv2106'),
      location: str(b.location),
      summary: str(b.summary),
    },
    work_experience: arr<Loose>(d.work_experience).map((w) => ({
      company: str(w.company), role: str(w.role), location: str(w.location), period: str(w.period),
      highlights: arr<Loose>(w.highlights).map((h) => ({ ...h, text: str(h.text ?? h) })),
      skills: arr<string>(w.skills),
    })),
    education: arr<Loose>(d.education).map((e) => ({
      institution: str(e.institution), degree: str(e.degree), location: str(e.location),
      period: str(e.period), thesis: str(e.thesis).replace(/[“”]/g, ''),
      coursework: str(e.coursework), honors: str(e.honors),
    })),
    skills: arr<Loose>(d.skills).map((s) => ({ category: str(s.category), value: str(s.value) })),
    projects: arr<Project>(d.projects),
    meta: { last_update: str(d.meta?.last_update) || undefined },
  };
}

export const cv: CV = normalize(raw as Loose);
