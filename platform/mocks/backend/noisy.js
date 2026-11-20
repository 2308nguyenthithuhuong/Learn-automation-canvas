// "Noisy page" backend: a tiny notes list the page shows, so a spec can prepare data once
// (beforeAll / a setup test) and check it from later tests. Kept in `b.state.noisy`.
import { registerBackend } from '../backend.js';

registerBackend((b) => {
  b.state.noisy = { notes: [], notesAdded: 0 };

  b.route('GET', '/api/notes', ({ state }) => ({ status: 200, body: { value: state.noisy.notes } }));

  b.route('POST', '/api/notes', ({ state, body }) => {
    const text = String(body?.text ?? '').trim();
    if (!text) return { status: 400, body: { error: 'a note needs some text' } };
    const note = { id: state.noisy.notes.length + 1, text };
    state.noisy.notes.push(note);
    state.noisy.notesAdded += 1;
    return { status: 201, body: note };
  });
});
