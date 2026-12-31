// Store-wide announcement bar text, controlled from the admin panel.
// Empty string = show the default marquee messages.
export function getAnnouncement(): string {
  return ((globalThis as any).__khanakAnnouncement ||= '') as string;
}

export function setAnnouncementText(text: string): string {
  (globalThis as any).__khanakAnnouncement = text.slice(0, 200);
  return getAnnouncement();
}
