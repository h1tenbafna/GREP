import { Header } from '@/components/Header';
import LexityApp from '@/components/LexityApp';

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <Header />
      <main className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-3xl mx-auto">
          <LexityApp />
        </div>
      </main>
    </div>
  );
}
