import NexoraChatWorkspace from '@/components/NexoraChatWorkspace';
import ViralGrowthBar from '@/components/ViralGrowthBar';
import StartServicesLauncherModal from '@/components/StartServicesLauncherModal';
import CreatorHqEngineCard from '@/components/CreatorHqEngineCard';
import SellbirdAutopilotCard from '@/components/SellbirdAutopilotCard';
import ClaudePlaybookHubCard from '@/components/ClaudePlaybookHubCard';
import HermesSkillHubCard from '@/components/HermesSkillHubCard';
import LeadAutomationStudioCard from '@/components/LeadAutomationStudioCard';
import TeamUpdateMeetingCard from '@/components/TeamUpdateMeetingCard';
import OwnerAuthenticatorCard from '@/components/OwnerAuthenticatorCard';
import type { Metadata } from 'next';
import { DashboardView } from '@/features/dashboard/dashboard-view';

export const metadata: Metadata = { title: 'Dashboard' };
export default function Page() { return (
    <>
      <DashboardView />
      <StartServicesLauncherModal role="owner" userEmail="zafarrajput@gmail.com" />
      <ViralGrowthBar />
      <NexoraChatWorkspace />
      <TeamUpdateMeetingCard role="owner" />
      <LeadAutomationStudioCard role="owner" />
      <HermesSkillHubCard role="owner" />
      <ClaudePlaybookHubCard role="owner" />
      <SellbirdAutopilotCard role="owner" />
      <CreatorHqEngineCard role="owner" />
      <OwnerAuthenticatorCard role="owner" />
    </>
  ); }









