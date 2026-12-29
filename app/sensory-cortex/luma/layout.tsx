export default function LumaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{'[data-gesture-ignore]{display:none !important}'}</style>
      {children}
    </>
  );
}
