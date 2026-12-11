import PostSuiteView from '@/features/studio/view';
import BrowserVideoRenderer from '@/components/studio/BrowserVideoRenderer';

export default function StudioPage() {
  return (
    <div className="space-y-6">
      <BrowserVideoRenderer />
      <PostSuiteView projectId="default" />
    </div>
  );
}
