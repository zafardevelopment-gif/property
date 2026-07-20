/** Parses `*word*` -> gold italic <em> and replaces {city} placeholder, matching the prototype's hero markup. */
export function parseHeroText(text: string, city: string): React.ReactNode[] {
  const withCity = text.replaceAll("{city}", city);
  const parts = withCity.split(/(\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={i} className="text-gold not-italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
