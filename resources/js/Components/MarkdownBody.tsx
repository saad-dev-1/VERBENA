import { Fragment, ReactNode } from 'react';

/**
 * Renders the small Markdown subset the AI writer and the blog use:
 * ## / ### headings, lists, --- rules, ``` code blocks, **bold** and *italic*.
 *
 * Everything is built as React elements, never as an HTML string, so
 * any HTML or script inside the text is shown as plain text.
 */

type Size = 'sm' | 'lg';

const styles: Record<Size, { h2: string; h3: string; hr: string; ul: string; li: string; p: string }> = {
    sm: {
        h2: 'font-serif text-xl md:text-2xl text-verbena-text mt-6 md:mt-8 mb-3 md:mb-4',
        h3: 'font-serif text-lg md:text-xl text-verbena-text mt-5 md:mt-6 mb-3',
        hr: 'my-6 md:my-8 border-verbena-border',
        ul: 'space-y-2 my-4 list-none',
        li: "text-verbena-text pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-verbena-gold text-sm md:text-base",
        p: 'text-verbena-text mb-4 leading-relaxed text-sm md:text-base',
    },
    lg: {
        h2: 'font-serif text-2xl md:text-3xl text-verbena-text mt-8 md:mt-10 mb-3 md:mb-4 leading-tight',
        h3: 'font-serif text-lg md:text-xl text-verbena-text mt-6 md:mt-8 mb-3',
        hr: 'my-8 md:my-10 border-verbena-border',
        ul: 'space-y-2 my-4 md:my-5 list-none',
        li: "text-verbena-text pl-5 relative before:content-['•'] before:absolute before:left-0 before:text-verbena-gold text-base md:text-lg",
        p: 'text-verbena-text mb-4 md:mb-5 leading-relaxed text-base md:text-lg',
    },
};

/** Turns **bold** and *italic* runs into elements; the rest stays plain text. */
export function inline(text: string): ReactNode {
    return text.split(/(\*\*.+?\*\*|\*[^*\s](?:[^*]*?[^*\s])?\*)/g).map((piece, i) => {
        if (i % 2 === 1 && piece.startsWith('**')) return <strong key={i}>{piece.slice(2, -2)}</strong>;
        if (i % 2 === 1) return <em key={i}>{piece.slice(1, -1)}</em>;
        return <Fragment key={i}>{piece}</Fragment>;
    });
}

function splitCode(body: string): { type: 'text' | 'code'; content: string }[] {
    const parts: { type: 'text' | 'code'; content: string }[] = [];
    const codeBlock = /```[^\n]*\n?([\s\S]*?)```/g;
    let last = 0;
    let match;

    while ((match = codeBlock.exec(body)) !== null) {
        if (match.index > last) parts.push({ type: 'text', content: body.slice(last, match.index) });
        parts.push({ type: 'code', content: match[1].trim() });
        last = match.index + match[0].length;
    }
    if (last < body.length) parts.push({ type: 'text', content: body.slice(last) });

    return parts;
}

export default function MarkdownBody({ body, size = 'lg' }: { body: string; size?: Size }) {
    const s = styles[size];

    return (
        <>
            {splitCode(body.replace(/\r\n/g, '\n')).map((part, partIdx) => {
                if (part.type === 'code') {
                    return (
                        <pre
                            key={partIdx}
                            className="bg-verbena-dark text-verbena-cream p-3 md:p-4 rounded overflow-x-auto my-5 md:my-6 text-xs font-mono leading-relaxed"
                        >
                            {part.content}
                        </pre>
                    );
                }

                return part.content
                    .split(/\n{2,}/)
                    .filter((para) => para.trim() !== '')
                    .map((para, i) => {
                        const key = `${partIdx}-${i}`;
                        const text = para.trim();

                        if (text.startsWith('### ')) return <h3 key={key} className={s.h3}>{inline(text.slice(4))}</h3>;
                        if (text.startsWith('## ')) return <h2 key={key} className={s.h2}>{inline(text.slice(3))}</h2>;
                        if (text.startsWith('# ')) return <h2 key={key} className={s.h2}>{inline(text.slice(2))}</h2>;
                        if (text === '---') return <hr key={key} className={s.hr} />;

                        if (/^\d+\.\s/m.test(text) || /^[-*]\s/m.test(text)) {
                            // Lines before the first list item (e.g. "Two forces:") stay a paragraph.
                            const lines = text.split('\n');
                            const first = lines.findIndex((line) => /^\s*(\d+\.|[-*])\s/.test(line));
                            const intro = lines.slice(0, first).join(' ').trim();
                            return (
                                <Fragment key={key}>
                                {intro && <p className={s.p}>{inline(intro)}</p>}
                                <ul className={s.ul}>
                                    {lines.slice(first).map((line, j) => {
                                        // \s+ (not \s*) so a line that starts with **bold** keeps its asterisks.
                                        const cleaned = line.trim().replace(/^\d+\.\s+/, '').replace(/^[-*]\s+/, '').trim();
                                        return cleaned ? <li key={j} className={s.li}>{inline(cleaned)}</li> : null;
                                    })}
                                </ul>
                                </Fragment>
                            );
                        }

                        return <p key={key} className={s.p}>{inline(text)}</p>;
                    });
            })}
        </>
    );
}
