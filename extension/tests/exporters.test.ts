import { describe, expect, it } from 'vitest';
import { DEMO_MEETING } from '../../shared/demoData';
import { exportMeetingToMarkdown, exportMeetingToText } from '../../shared/exporters';

describe('Meeting Exporters', () => {
  it('exports Markdown with all 10 structured note sections and demo banner', () => {
    const md = exportMeetingToMarkdown(DEMO_MEETING);
    expect(md).toContain('# Q1 Product Strategy Discussion [DEMO]');
    expect(md).toContain('DEMO DATA');
    expect(md).toContain('## 1. Executive Summary');
    expect(md).toContain('## 5. Decisions Made');
    expect(md).toContain('## 6. Action Items');
    expect(md).toContain('## 9. Unresolved Questions');
    expect(md).toContain('## 10. Follow-up Recommendations');
    expect(md).toContain('## Transcript');
  });

  it('exports translated Markdown report including Bengali segments', () => {
    const md = exportMeetingToMarkdown(DEMO_MEETING, 'bn');
    expect(md).toContain('Bengali (বাংলা) Translation');
    expect(md).toContain('আমাদের শুক্রবার, ২৭ ফেব্রুয়ারির আগে প্রোডাক্ট লঞ্চ সম্পন্ন করতে হবে');
  });

  it('exports plain text without markdown headings', () => {
    const txt = exportMeetingToText(DEMO_MEETING);
    expect(txt).not.toContain('## 1. Executive Summary');
    expect(txt).toContain('1. Executive Summary');
  });
});
