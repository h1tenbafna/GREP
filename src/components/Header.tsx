import { Logo } from "@/components/icons/Logo";

export function Header() {
  return (
    <header className="py-4 px-0">
      <div className="flex items-center gap-3">
        <Logo className="text-primary h-8 w-8" />
        <h1 className="text-2xl font-bold text-accent font-headline tracking-tight">
          Lexity
        </h1>
      </div>
    </header>
  );
}
