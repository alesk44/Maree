export function downloadSvgFromElement(elementId: string, filename: string): boolean {
  const svg = document.getElementById(elementId);
  if (!(svg instanceof SVGSVGElement)) return false;

  const source = new XMLSerializer().serializeToString(svg);
  const link = document.createElement("a");
  link.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  link.download = filename;
  link.hidden = true;

  document.body.append(link);
  link.click();
  link.remove();

  return true;
}
