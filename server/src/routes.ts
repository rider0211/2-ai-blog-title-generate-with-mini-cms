import { Router } from 'express';
import { z } from 'zod';
import db from './db.js';
import { generateTitles } from './openai.js';

const r = Router();

// Helpers
const rowToDto = (row: any) => ({ id: row.id, topic: row.topic, title: row.title, tag: row.tag ?? null, created_at: row.created_at });

// POST /api/generate { topic, exclude?[] }
r.post('/generate', async (req, res) => {
    const schema = z.object({ topic: z.string().min(3), exclude: z.array(z.string()).optional() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
        const { topic, exclude = [] } = parsed.data;
        // also exclude already-saved titles
        const saved = db.prepare('SELECT title FROM titles').all().map((r: any) => r.title);
        const ideas = await generateTitles(topic, [...new Set([...exclude, ...saved])]);
        // dedupe vs saved and within list
        const unique = Array.from(new Set(ideas.filter(t => t && !saved.includes(t))));
        res.json({ ideas: unique.slice(0, 5) });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

// POST /api/titles { topic, title, tag? }
r.post('/titles', (req, res) => {
    const schema = z.object({ topic: z.string().min(3), title: z.string().min(3), tag: z.string().optional() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
        const { topic, title, tag } = parsed.data;
        const stmt = db.prepare('INSERT INTO titles (topic, title, tag) VALUES (?, ?, ?)');
        const info = stmt.run(topic, title, tag ?? null);
        const row = db.prepare('SELECT * FROM titles WHERE id = ?').get(info.lastInsertRowid);
        res.status(201).json(rowToDto(row));
    } catch (e: any) {
        if (e.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Title already saved' });
        res.status(500).json({ error: e.message });
    }
});

// GET /api/titles?search=&tag=
r.get('/titles', (req, res) => {
    const search = String(req.query.search || '').trim();
    const tag = String(req.query.tag || '').trim();
    let sql = 'SELECT * FROM titles';
    const params: any[] = [];
    const clauses: string[] = [];
    if (search) { clauses.push('(title LIKE ? OR topic LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (tag) { clauses.push('tag = ?'); params.push(tag); }
    if (clauses.length) sql += ' WHERE ' + clauses.join(' AND ');
    sql += ' ORDER BY created_at DESC';
    const rows = db.prepare(sql).all(...params);
    res.json(rows.map(rowToDto));
});

// PATCH /api/titles/:id { title?, tag? }
r.patch('/titles/:id', (req, res) => {
    const id = Number(req.params.id);
    const schema = z.object({ title: z.string().min(3).optional(), tag: z.string().optional() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
        const fields: string[] = [];
        const params: any[] = [];
        if (parsed.data.title) { fields.push('title = ?'); params.push(parsed.data.title); }
        if (parsed.data.tag !== undefined) { fields.push('tag = ?'); params.push(parsed.data.tag || null); }
        if (!fields.length) return res.status(400).json({ error: 'No changes' });
        params.push(id);
        db.prepare(`UPDATE titles SET ${fields.join(', ')} WHERE id = ?`).run(...params);
        const row = db.prepare('SELECT * FROM titles WHERE id = ?').get(id);
        res.json(rowToDto(row));
    } catch (e: any) {
        if (e.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Title already exists' });
        res.status(500).json({ error: e.message });
    }
});

// DELETE /api/titles/:id
r.delete('/titles/:id', (req, res) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM titles WHERE id = ?').run(id);
    res.status(204).end();
});

// GET /api/tags -> [{ tag, count }]
r.get('/tags', (req, res) => {
    const rows = db.prepare(
        "SELECT tag, COUNT(*) AS count \
     FROM titles \
     WHERE tag IS NOT NULL AND TRIM(tag) <> '' \
     GROUP BY tag \
     ORDER BY count DESC"
    ).all();
    res.json(rows);
});

export default r;