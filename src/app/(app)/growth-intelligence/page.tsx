import type { Metadata } from 'next';
import { GrowthView } from '@/features/growth-intelligence/growth-view';

export const metadata: Metadata = { title: 'Growth Intelligence' };
export default function Page() { return <GrowthView />; }
