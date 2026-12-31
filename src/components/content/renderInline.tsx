import { Fragment, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Plain text with optional `[label](href)` links. Internal hrefs start with "/" and carry no locale. */
export function renderInline(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  let last = 0;

  for (const match of text.matchAll(LINK)) {
    const [raw, label, href] = match;
    if (match.index > last) nodes.push(<Fragment key={last}>{text.slice(last, match.index)}</Fragment>);
    nodes.push(
      href.startsWith("/") ? (
        <Link key={match.index} href={href}>{label}</Link>
      ) : (
        <a key={match.index} href={href}>{label}</a>
      ),
    );
    last = match.index + raw.length;
  }

  if (last === 0) return text;
  if (last < text.length) nodes.push(<Fragment key={last}>{text.slice(last)}</Fragment>);
  return nodes;
}
