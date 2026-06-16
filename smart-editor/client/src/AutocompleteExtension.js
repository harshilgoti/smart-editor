import { Extension } from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

export const autocompleteKey = new PluginKey('autocomplete');

export const AutocompleteExtension = Extension.create({
  name: 'autocomplete',

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: autocompleteKey,

        state: {
          init: () => ({ suggestion: '' }),
          apply(tr, prev) {
            const meta = tr.getMeta(autocompleteKey);
            // Clear suggestion on any real text change
            if (meta !== undefined) return meta;
            if (tr.docChanged) return { suggestion: '' };
            return prev;
          },
        },

        props: {
          // Render ghost text after the cursor
          decorations(state) {
            const { suggestion } = this.getState(state);
            if (!suggestion) return DecorationSet.empty;

            const { from } = state.selection;
            const ghost = Decoration.widget(
              from,
              () => {
                const span = document.createElement('span');
                span.className = 'ghost-text';
                span.textContent = suggestion;
                return span;
              },
              { side: 1, key: 'autocomplete-ghost' }
            );

            return DecorationSet.create(state.doc, [ghost]);
          },

          // Tab accepts, Escape dismisses
          handleKeyDown(view, event) {
            const { suggestion } = autocompleteKey.getState(view.state);
            if (!suggestion) return false;

            if (event.key === 'Tab') {
              event.preventDefault();
              const { from } = view.state.selection;
              const tr = view.state.tr
                .insertText(suggestion, from)
                .setMeta(autocompleteKey, { suggestion: '' });
              view.dispatch(tr);
              return true;
            }

            if (event.key === 'Escape') {
              view.dispatch(view.state.tr.setMeta(autocompleteKey, { suggestion: '' }));
              return true;
            }

            return false;
          },
        },
      }),
    ];
  },
});

// Call this from React to push a new suggestion into the editor
export function setGhostText(editor, suggestion) {
  if (!editor) return;
  editor.view.dispatch(
    editor.view.state.tr.setMeta(autocompleteKey, { suggestion })
  );
}
