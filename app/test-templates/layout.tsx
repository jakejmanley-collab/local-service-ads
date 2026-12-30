// The old flyer designs use these fonts. The rest of the site doesn't load them.
export default function FlyerFonts({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Anton&family=Poppins:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700&family=Roboto:wght@400;700;900&display=swap"
        rel="stylesheet"
      />
      {children}
    </>
  );
}
