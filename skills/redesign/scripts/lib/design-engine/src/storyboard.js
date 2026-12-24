// A motion storyboard drafted from a direction. The agent refines it before any animation is written.

const PURPOSE = {
  opening: 'Show the subject at its most characteristic and say what this is',
  stillness: 'Nothing moves. Let the previous moment land',
  offer: 'State the offer in plain words with one action',
  booking: 'Let the visitor act, with real availability or a real contact route',
  close: 'End deliberately and give the way onward',
  evidence: 'Prove the claim with something checkable',
  people: 'Introduce the people responsible, only with real names',
  detail: 'Reward attention with one close look',
  route: 'Show the path and where each part happens',
  map: 'Place the visitor in the territory',
};

export function storyboard(direction, engine) {
  const personality = engine.find(direction.fingerprint.personality);
  const signature = direction.techniques.signature.map((id) => engine.find(id));
  const support = direction.techniques.support.map((id) => engine.find(id));
  const [quick, slow] = personality.tokens.duration;
  let used = 0;
  return direction.sections.map((section, index) => {
    const next = direction.sections[index + 1]?.beat;
    const base = {
      scene: index + 1,
      beat: section.beat,
      role: section.role,
      purpose: PURPOSE[section.beat] ?? `Advance the story: ${section.beat.replace(/-/g, ' ')}`,
      height: section.height ? `${section.height}svh` : 'content',
      next: next ? next.replace(/-/g, ' ') : 'end of page',
    };
    if (section.role === 'still') return { ...base, start: 'complete composition', end: 'identical', technique: null, scroll: 'normal flow', text: 'present from the start', mobile: 'same' };
    if (section.role === 'signature' && signature.length) {
      const t = signature[used++ % signature.length];
      return {
        ...base,
        technique: t.id,
        start: `content present and readable; ${t.timeline}`,
        end: 'settled composition, no residual movement',
        scroll: t.trigger.includes('scroll') ? `${Math.max(100, section.height ?? 100)}svh of travel` : t.trigger,
        duration: t.duration,
        easing: personality.tokens.easeOut,
        camera: personality.tokens.depth >= 0.6 ? 'one camera move; objects stay still inside it' : 'fixed frame',
        text: 'headline first, supporting copy already in place',
        mobile: t.responsive,
        reduced: t.reducedMotion,
      };
    }
    const t = support.length ? support[index % support.length] : null;
    return {
      ...base,
      technique: null,
      start: 'content visible without script',
      end: 'same',
      scroll: 'normal flow',
      duration: `${quick}-${Math.round((quick + slow) / 2)}ms, only on interaction`,
      interaction: t?.id ?? 'press feedback only',
      text: 'static',
      mobile: 'same content, shorter section',
    };
  });
}
