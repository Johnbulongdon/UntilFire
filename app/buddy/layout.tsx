import type { Metadata } from 'next'

// Invite links are single-use and private: never indexed, never cached as a page of their own.
export const metadata: Metadata = {
  title: 'Freedom buddy',
  robots: { index: false, follow: false },
}

export default function BuddyLayout({ children }: { children: React.ReactNode }) {
  return children
}
