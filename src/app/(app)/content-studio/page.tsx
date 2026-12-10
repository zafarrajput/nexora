import type { Metadata } from 'next';
import { ContentStudioView } from '@/features/content-studio/content-studio-view';

export const metadata: Metadata = { title: 'Content Studio' };
export default function Page() { return <ContentStudioView />; }
