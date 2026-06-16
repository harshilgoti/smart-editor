import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef, useState } from 'react';
import { AutocompleteExtension, setGhostText } from './AutocompleteExtension';
import './index.css';

const DEBOUNCE_MS = 450;

export default function App() {
  const [status, setStatus] = useState('');
  const debounceTimer = useRef(null);
  const lastText = useRef('');

  const editor = useEditor({
    extensions: [StarterKit, AutocompleteExtension],
    content: '<p></p>',
    editorProps: {
      attributes: {
        class: 'editor-area',
        spellcheck: 'true',
      },
    },
    onUpdate({ editor }) {
      const text = editor.getText();

      // Don't trigger if text didn't actually change (e.g. mark-only transactions)
      if (text === lastText.current) return;
      lastText.current = text;

      clearTimeout(debounceTimer.current);

      if (!text.trim()) {
        setStatus('');
        return;
      }

      setStatus('thinking...');
      debounceTimer.current = setTimeout(() => fetchSuggestion(editor, text), DEBOUNCE_MS);
    },
  });

  useEffect(() => () => clearTimeout(debounceTimer.current), []);

  async function fetchSuggestion(editor, text) {
    try {
      const res = await fetch('/api/autocomplete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const { suggestion } = await res.json();
      setGhostText(editor, suggestion ?? '');
      setStatus(suggestion ? 'Tab to accept' : '');
    } catch {
      setStatus('');
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Smart Editor</h1>
        <span className="tagline">AI-powered autocomplete — Tab to accept</span>
      </header>

      <main className="editor-wrapper">
        <EditorContent editor={editor} />
      </main>

      <footer className="status-bar">
        {status && <span className="status">{status}</span>}
        <span className="hint">Tab = accept &nbsp;·&nbsp; Esc = dismiss</span>
      </footer>
    </div>
  );
}
