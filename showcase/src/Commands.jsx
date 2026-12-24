import { useState } from 'react';
import Copy from './Copy.jsx';
import { agents, modifiers, owner, skills } from './project.js';

const says = { ran: 'We installed Unframe, called the skill in the real agent and it ran.', installed: 'The installer puts the skill where this agent’s documentation says it looks. We have not run it inside the agent yet.', copy: 'The installer accepts this agent, but its documentation names another folder. You may have to copy the skill there, the manual shows how. We have not run it inside the agent yet.' };

export default function Commands() {
  const [skill, setSkill] = useState('everything');
  const [brief, setBrief] = useState('A site for a violin maker');
  const [on, setOn] = useState(['--cinematic']);
  const [agent, setAgent] = useState(agents[0]);
  const [one, setOne] = useState(false);
  const call = agent.call.replace('everything', skill);
  const command = [call, brief.trim(), ...modifiers.map(([m]) => m).filter((m) => on.includes(m))].filter(Boolean).join(' ');
  return (
    <section className="commands" id="commands" aria-labelledby="commands-title">
      <h2 id="commands-title">Say what you need</h2>
      <fieldset className="skills">
        <legend>Fifteen skills. Most people only need the first.</legend>
        {skills.map(([id, text]) => (
          <label key={id}>
            <input type="radio" name="skill" value={id} checked={id === skill} onChange={() => setSkill(id)} />
            <span className="skill-name">/{id}</span>
            <span className="skill-text">{text}</span>
          </label>
        ))}
      </fieldset>
      <div className="compose">
        <label className="field">In your words<textarea rows={2} value={brief} onChange={(e) => setBrief(e.target.value.replace(/\n/g, ' '))} /></label>
        <fieldset className="mods">
          <legend>Modifiers, if you want them</legend>
          {modifiers.map(([m, text]) => (
            <label key={m}><input type="checkbox" checked={on.includes(m)} onChange={() => setOn((l) => (l.includes(m) ? l.filter((x) => x !== m) : [...l, m]))} /><span>{m}</span><small>{text}</small></label>
          ))}
        </fieldset>
        <label className="field">Your agent
          <select value={agent.flag} onChange={(e) => setAgent(agents.find((a) => a.flag === e.target.value))}>
            {agents.map((a) => <option key={a.flag} value={a.flag}>{a.name}</option>)}
          </select>
        </label>
        <p className="agent-state">{says[agent.state]}</p>
        <h3 id="install">Install once</h3>
        <Copy name="Install command" text={`npx skills add ${owner}/Unframe --agent ${agent.flag}${one ? ` --skill ${skill}` : ''}`} />
        <label className="only"><input type="checkbox" checked={one} onChange={() => setOne(!one)} /> Only /{skill}, not the whole set</label>
        <h3>Then ask</h3>
        <Copy name="Request" text={command} />
      </div>
    </section>
  );
}
