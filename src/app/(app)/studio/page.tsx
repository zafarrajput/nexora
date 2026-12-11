import PostSuiteView from '@/features/studio/view';
import LocalFolderEditorModule from '@/components/studio/LocalFolderEditorModule';
import BrowserVideoRenderer from '@/components/studio/BrowserVideoRenderer';

export default function StudioPage() {
  return (
    <div className="space-y-6">
      <LocalFolderEditorModule />
      <BrowserVideoRenderer />
      <PostSuiteView projectId="default" />
    </div>
  );
}
