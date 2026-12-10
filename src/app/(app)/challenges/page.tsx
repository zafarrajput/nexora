import type { Metadata } from 'next';
import { ChallengesView } from '@/features/challenges/challenges-view';

export const metadata: Metadata = { title: 'Challenges' };
export default function Page() { return <ChallengesView />; }
