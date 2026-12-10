import type { Metadata } from 'next';
import { PromotionView } from '@/features/promotion-planner/promotion-view';

export const metadata: Metadata = { title: 'Promotion Planner' };
export default function Page() { return <PromotionView />; }
