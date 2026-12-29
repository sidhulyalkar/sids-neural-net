export default function LumaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{'[data-gesture-ignore],nextjs-portal,[data-next-badge],[data-nextjs-dev-tools-button],[data-nextjs-toast],a[aria-label="Return home"]{display:none !important}'}</style>
      {children}
    </>
  );
}
