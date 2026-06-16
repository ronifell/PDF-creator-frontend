export function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary shadow-soft">
        <div className="h-4 w-4 rounded-md bg-accent" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-base font-extrabold tracking-tight text-primary">MOTOVO</span>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-fg">
          PDF Studio
        </span>
      </div>
    </div>
  );
}
