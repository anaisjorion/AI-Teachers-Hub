import PageView from '@/components/PageView';
import { getPage } from '@/lib/content';

export const metadata = { title: { absolute: 'AI Hub' } };

export default function Home() {
  return <PageView page={getPage('/')} />;
}
