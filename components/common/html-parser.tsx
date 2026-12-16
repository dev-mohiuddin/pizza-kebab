import React from "react";
import parse, {
  domToReact,
  Element as DomElement,
  HTMLReactParserOptions,
  DOMNode,
} from "html-react-parser";

// Keep server and client output identical so rich text does not trigger hydration mismatches.
const sanitizeHtml = (html: string) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, "$1=$2$2");

// Universal HTML parser for backend rich text.
// Plain elements (no opacity-0 motion) so text shows on client navigation,
// not only after hard reload.
export const parseHtml = (html: string): React.ReactNode => {
  if (!html) return null;
  const clean = sanitizeHtml(html);

  const options: HTMLReactParserOptions = {
    replace: (node: DOMNode) => {
      if (node.type !== "tag") return;
      const tag = (node as DomElement).name;
      const children = domToReact((node as any).children, options as any);
      switch (tag) {
        case "h1":
          return <h1 className="text-3xl font-bold mb-2">{children}</h1>;
        case "h2":
          return <h2 className="text-2xl font-bold mb-2">{children}</h2>;
        case "h3":
          return <h3 className="text-xl font-bold mb-2">{children}</h3>;
        case "p":
          return <p className="mb-4">{children}</p>;
        case "ul":
          return (
            <ul className="list-disc pl-6 mb-4 space-y-2">{children}</ul>
          );
        case "ol":
          return (
            <ol className="list-decimal pl-6 mb-4 space-y-2">{children}</ol>
          );
        case "li":
          return <li>{children}</li>;
        default:
          return undefined;
      }
    },
  };
  return parse(clean, options as any);
};
