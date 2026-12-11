import TeamUpdateMeetingCard from '@/components/TeamUpdateMeetingCard';
import DashboardView from '@/components/DashboardView';

export default function Page() {
  return (
    <>
      <DashboardView />
      <TeamUpdateMeetingCard role="owner" />
    </>
  );
}
