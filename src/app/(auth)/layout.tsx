import Link from 'next/link';
import type { ReactNode } from 'react';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
import { LanguageSwitcher } from '@/i18n/provider';
export default function AuthLayout({ children }: { children: ReactNode }) { return (<div className='flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12'><div className='mb-6 flex w-full max-w-md items-center justify-between'><Link href='/' className='inline-flex items-center'><NexoraLogo size='lg' /></Link><LanguageSwitcher /></div><div className='w-full max-w-md'>{children}</div></div>); }
