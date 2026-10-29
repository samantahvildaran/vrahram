// Rebuild only supported formatting; never preserve attributes or executable markup.
export function safeRichText(value: string, html: boolean): string {
  const output = document.createElement("div");
  if (!html) { output.textContent = value; return output.innerHTML.replace(/\n/g, "<br>"); }
  const input = new DOMParser().parseFromString(value, "text/html");
  const allowed = new Set(["P","DIV","BR","H2","H3","STRONG","B","EM","I","U","UL","OL","LI","BLOCKQUOTE"]);
  const blocked = new Set(["SCRIPT","STYLE","IFRAME","OBJECT","EMBED","SVG","MATH","TEMPLATE"]);
  const copy = (source: Node, target: Node) => {
    if (source.nodeType === Node.TEXT_NODE) { target.appendChild(document.createTextNode(source.textContent || "")); return; }
    if (!(source instanceof Element) || blocked.has(source.tagName)) return;
    const next = allowed.has(source.tagName) ? document.createElement(source.tagName.toLowerCase()) : target;
    if (next !== target) target.appendChild(next);
    source.childNodes.forEach(child => copy(child, next));
  };
  input.body.childNodes.forEach(child => copy(child, output));
  return output.innerHTML;
}
