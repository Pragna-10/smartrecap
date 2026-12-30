import 'fake-indexeddb/auto';
import { describe, expect, it, beforeEach } from 'vitest';
import { DEMO_MEETING } from '../../shared/demoData';
import {
  clearAllMeetings,
  deleteMeeting,
  ensureDemoMeetingSeeded,
  getMeetingById,
  listMeetings,
  purgeExpiredMeetings,
  saveMeeting,
} from '../src/storage/db';

describe('IndexedDB Meeting Library', () => {
  beforeEach(async () => {
    await clearAllMeetings();
  });

  it('seeds demo meeting and lists it', async () => {
    await ensureDemoMeetingSeeded();
    const list = await listMeetings();
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(DEMO_MEETING.id);
  });

  it('saves, updates, and deletes a meeting', async () => {
    const custom = { ...DEMO_MEETING, id: 'custom-1', title: 'Sprint Retro', isDemo: false };
    await saveMeeting(custom);
    const fetched = await getMeetingById('custom-1');
    expect(fetched?.title).toBe('Sprint Retro');

    await deleteMeeting('custom-1');
    const afterDelete = await getMeetingById('custom-1');
    expect(afterDelete).toBeUndefined();
  });

  it('purges expired non-demo meetings while preserving demo meeting', async () => {
    await ensureDemoMeetingSeeded();
    const oldDate = new Date(Date.now() - 120 * 86400000).toISOString();
    await saveMeeting({
      ...DEMO_MEETING,
      id: 'expired-1',
      title: 'Old Meeting',
      createdAt: oldDate,
      isDemo: false,
    });

    const deletedCount = await purgeExpiredMeetings(90);
    expect(deletedCount).toBe(1);
    const remaining = await listMeetings();
    expect(remaining.map((m) => m.id)).toEqual([DEMO_MEETING.id]);
  });
});
