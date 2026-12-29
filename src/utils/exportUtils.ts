import { ClientQuestion, EditableBrief } from '../types';

export function formatBriefAsMarkdown(
  brief: EditableBrief,
  originalMessage: string,
  isDemoMode = true
): string {
  const modeNotice = isDemoMode
    ? 'Generated in BriefReady (DEMO MODE — deterministic frontend preview). Unconfirmed items remain marked "To be confirmed".'
    : 'Generated in BriefReady (Live AI · Quote-Locked). Unconfirmed items remain marked "To be confirmed".';

  return `# ${brief.title}

> ${modeNotice}

## Project Description
${brief.description}

## Deliverables
${brief.deliverables}

## Features
${brief.features}

## Requirements
${brief.requirements}

## Timeline
${brief.timeline}

## Roles
${brief.roles}

## Definition of Done
${brief.definitionOfDone}

---
## Original Client Message
> ${originalMessage.replace(/\n/g, '\n> ')}
`;
}

export function formatQuestionsPlain(questions: ClientQuestion[]): string {
  return questions
    .map((q, i) => `${i + 1}. [${q.priority}] ${q.question}\n   Reason: ${q.reason}`)
    .join('\n\n');
}

export function formatQuestionsWhatsApp(questions: ClientQuestion[]): string {
  const lines = questions.map((q, i) => `${i + 1}. *${q.question}*`);
  return `Hi! Thanks for sharing your project request. Before we lock in the scope and quote, could you help clarify a few quick points?\n\n${lines.join('\n')}\n\nThank you!`;
}

export function formatQuestionsEmail(questions: ClientQuestion[], projectTitle: string): string {
  const lines = questions.map(
    (q, i) => `${i + 1}. ${q.question}\n   (Why we're asking: ${q.reason})`
  );
  return `Subject: Quick clarification questions — ${projectTitle}

Hi,

Thank you for sending over your project request. To make sure we prepare an accurate project brief and avoid any surprises later, could you please clarify the following points?

${lines.join('\n\n')}

Once confirmed, we will send over the finalized brief for your review.

Best regards,`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
