import 'dotenv/config';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY!;
const OPENAI_BASE = process.env.OPENAI_BASE || 'https://api.openai.com/v1';
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

/** Strip fences, extract a JSON array (or {titles:[]}) from any text. */
function parseTitles(text: string): string[] {
    // 1) remove code fences if present
    let s = text.trim();
    if (s.startsWith('```')) {
        // remove leading ```json / ``` and trailing ```
        s = s.replace(/^```(?:json|javascript)?\s*/i, '').replace(/```$/i, '').trim();
    }

    // 2) try parse as array or object directly
    try {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed)) return parsed;
        if (parsed && Array.isArray(parsed.titles)) return parsed.titles;
    } catch {
        /* continue */
    }

    // 3) try to find the first [...] array substring
    const m = s.match(/\[[\s\S]*\]/);
    if (m) {
        try {
            const arr = JSON.parse(m[0]);
            if (Array.isArray(arr)) return arr;
        } catch { /* ignore */ }
    }

    // 4) fallback: split lines, strip bullets/numbers
    return s
        .split('\n')
        .map(line => line.replace(/^```|```$/g, ''))            // leftover fences
        .map(line => line.replace(/^[-*•\d.)\s]+/, '').trim())  // bullets/nums
        .filter(Boolean);
}

export async function generateTitles(topic: string, exclude: string[] = []) {
    const system =
        'You create catchy, specific, SEO-friendly blog post titles. 65 chars max. ' +
        'Return JSON with a key "titles" and value as an array of exactly 5 strings.';

    const user =
        `Topic: ${topic}\n\n` +
        `Avoid duplicates and these exact titles: ${exclude.join(' | ') || '(none)'}`;

    const res = await fetch(`${OPENAI_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
            model: MODEL,
            // Ask for *strict* JSON; models that support this will comply.
            response_format: { type: 'json_object' },
            messages: [
                { role: 'system', content: system },
                { role: 'user', content: user },
            ],
            temperature: 0.7,
        }),
    });

    if (!res.ok) {
        const err = await res.text();
        throw new Error(`OpenAI error: ${res.status} ${err}`);
    }

    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? '';
    const titles = parseTitles(content)
        .map(t => String(t).trim())
        .filter(Boolean);

    // ensure exactly 5 (model could over/under-shoot in rare cases)
    return titles.slice(0, 5);
}
