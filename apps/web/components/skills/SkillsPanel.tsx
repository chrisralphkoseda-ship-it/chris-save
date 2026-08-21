import { Panel } from '../common/Panel';
import type { DashboardViewModel } from '../../lib/view-model';
import { Barbell, Brain, ChatsCircle, Code, BookOpenText } from '@phosphor-icons/react';
const skillIcons = { Logic: Brain, 'Research & Debate': BookOpenText, Charisma: ChatsCircle, Fitness: Barbell, Programming: Code } as const;
export function SkillsPanel({ skills }: { skills: DashboardViewModel['skills'] }) {
  return <Panel title="SKILLS" className="skills-panel">{skills.length ? <div className="skills-list">{skills.slice(0,5).map(skill=>{const Icon=skillIcons[skill.name as keyof typeof skillIcons] ?? Brain;return <div className="skill-row" key={skill.name}><span className="skill-icon" aria-hidden="true"><Icon size={23} weight="duotone" /></span><strong>{skill.name}</strong><div className="skill-track"><span style={{width:`${skill.progressPercentage}%`}} /></div><b>{skill.level}</b></div>})}</div> : <p className="empty-state">No skills recorded.</p>}</Panel>;
}
