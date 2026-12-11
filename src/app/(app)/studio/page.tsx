import PostSuiteView from '@/features/studio/view';
import BrowserVideoRenderer from '@/components/studio/BrowserVideoRenderer';
import WeddingCardMaker from '@/components/studio/WeddingCardMaker';

export default function StudioPage() {
  return (
    <div className="space-y-6">
      <BrowserVideoRenderer />
      <WeddingCardMaker />
      <PostSuiteView projectId="default" />
    </div>
  );
}
