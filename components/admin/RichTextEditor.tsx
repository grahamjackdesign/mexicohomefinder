'use client';

import { useImperativeHandle, type Ref } from 'react';
import { useEditor, useEditorState, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle, FontSize } from '@tiptap/extension-text-style';
import { Bold, Italic, Underline as UnderlineIcon, RemoveFormatting } from 'lucide-react';
import { FONT_SIZES } from '@/lib/rich-text';

export type RichTextHandle = {
  getHtml: () => string;
  setHtml: (html: string) => void;
};

type Props = {
  initialHtml: string;
  /** Called on every user edit with the HTML and its plain-text equivalent. */
  onChange: (html: string, plain: string) => void;
  ref?: Ref<RichTextHandle>;
};

const btn = (active: boolean) =>
  `p-1.5 rounded-md border text-gray-700 transition ${active ? 'bg-gray-900 text-white border-gray-900' : 'border-transparent hover:bg-gray-100'}`;

export default function RichTextEditor({ initialHtml, onChange, ref }: Props) {
  const editor = useEditor({
    // Only what the site can display: bold, italic, underline, a few sizes. Everything else is switched off.
    extensions: [
      StarterKit.configure({
        heading: false, blockquote: false, bulletList: false, orderedList: false, listItem: false,
        listKeymap: false, code: false, codeBlock: false, horizontalRule: false, strike: false, link: false,
      }),
      TextStyle,
      FontSize,
    ],
    content: initialHtml,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          'min-h-[10rem] max-h-80 overflow-y-auto px-3 py-2 text-sm leading-relaxed text-gray-800 focus:outline-none [&_p]:mb-3 [&_p:last-child]:mb-0',
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML(), editor.getText({ blockSeparator: '\n\n' }).trim()),
  });

  useImperativeHandle(
    ref,
    () => ({
      getHtml: () => editor?.getHTML() ?? '',
      setHtml: (html: string) => {
        editor?.commands.setContent(html, { emitUpdate: true });
      },
    }),
    [editor]
  );

  const toolbar = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive('bold') ?? false,
      italic: editor?.isActive('italic') ?? false,
      underline: editor?.isActive('underline') ?? false,
      size: (editor?.getAttributes('textStyle').fontSize as string | undefined) ?? '',
    }),
  });

  if (!editor) return <div className="h-48 rounded-lg border border-gray-200 bg-gray-50" />;
  const state = toolbar ?? { bold: false, italic: false, underline: false, size: '' };

  // Keep the text selection when a toolbar button is pressed.
  const keepFocus = (e: React.MouseEvent) => e.preventDefault();

  return (
    <div className="rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-gray-300">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-100 px-2 py-1.5">
        <button type="button" title="Bold" aria-label="Bold" onMouseDown={keepFocus} onClick={() => editor.chain().focus().toggleBold().run()} className={btn(state.bold)}>
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" title="Italic" aria-label="Italic" onMouseDown={keepFocus} onClick={() => editor.chain().focus().toggleItalic().run()} className={btn(state.italic)}>
          <Italic className="w-4 h-4" />
        </button>
        <button type="button" title="Underline" aria-label="Underline" onMouseDown={keepFocus} onClick={() => editor.chain().focus().toggleUnderline().run()} className={btn(state.underline)}>
          <UnderlineIcon className="w-4 h-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-gray-200" />
        <select
          aria-label="Text size"
          title="Text size"
          value={state.size}
          onChange={(e) => {
            const v = e.target.value;
            if (v) editor.chain().focus().setFontSize(v).run();
            else editor.chain().focus().unsetFontSize().run();
          }}
          className="text-xs border border-gray-200 rounded-md px-2 py-1.5 bg-white text-gray-700"
        >
          <option value="">Normal</option>
          {FONT_SIZES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <button
          type="button"
          title="Clear formatting"
          aria-label="Clear formatting"
          onMouseDown={keepFocus}
          onClick={() => editor.chain().focus().unsetAllMarks().run()}
          className={`${btn(false)} ml-auto`}
        >
          <RemoveFormatting className="w-4 h-4" />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
