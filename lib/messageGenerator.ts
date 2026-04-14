export type Vibe = 'beast' | 'chill' | 'low';
export type ModuleType = 'task' | 'habit' | 'expense';

export function generateVibeMessage(
  moduleType: ModuleType,
  moduleName: string,
  vibe: Vibe,
  repeatCount: number
): { title: string; body: string } {
  // Escalation logic based on repeat count
  // 1st: gentle
  // 2nd: slightly urgent
  // 3rd: assertive
  // 4th+: trigger email (handled elsewhere), but keep aggressive push
  const level = repeatCount === 0 ? 1 : repeatCount === 1 ? 2 : repeatCount === 2 ? 3 : 4;

  let title = '';
  let body = '';

  if (vibe === 'beast') {
    if (level === 1) {
      title = `Time to crush it: ${moduleName}`;
      body = `Let's get this ${moduleType} done right now. No excuses.`;
    } else if (level === 2) {
      title = `Still waiting on this ${moduleType}...`;
      body = `Focus up and execute. "${moduleName}" isn't going to finish itself.`;
    } else if (level >= 3) {
      title = `STOP SCROLLING. EXECUTE.`;
      body = `You are running out of time for "${moduleName}". Do it. Now.`;
    }
  } else if (vibe === 'chill') {
    if (level === 1) {
      title = `Gentle reminder for your ${moduleType} 😌`;
      body = `Whenever you're ready, "${moduleName}" is waiting for you. Take a breath and dive in.`;
    } else if (level === 2) {
      title = `Checking in on "${moduleName}"`;
      body = `Hey friend, don't forget to take care of this ${moduleType} when you have a moment.`;
    } else if (level >= 3) {
      title = `Let's try to wrap this up 🌱`;
      body = `I know you've got this. "${moduleName}" needs a little attention. No stress, just action.`;
    }
  } else if (vibe === 'low') {
    if (level === 1) {
      title = `Just one small step...`;
      body = `Can you do just a tiny bit of "${moduleName}"? Every bit counts.`;
    } else if (level === 2) {
      title = `Still pending: ${moduleName}`;
      body = `I know energy is low today. Just do the bare minimum for this ${moduleType}. It’s enough.`;
    } else if (level >= 3) {
      title = `Show up for yourself`;
      body = `Even on tough days, we move forward. Please knock out "${moduleName}". I believe in you.`;
    }
  } else {
    // Fallback
    title = `Reminder: ${moduleName}`;
    body = `Please complete your ${moduleType}.`;
  }

  return { title, body };
}
