import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import BubbleMenuExtension from '@tiptap/extension-bubble-menu';
import { Bold, Italic, Strikethrough } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

interface TipTapEditorProps {
    content: string;
    onChange: (content: string) => void;
    editable?: boolean;
}

export default function TipTapEditor({ content, onChange, editable = true }: TipTapEditorProps) {
    // ...

    const editor = useEditor({
        extensions: [
            StarterKit,
            BubbleMenuExtension,
            Placeholder.configure({
                placeholder: 'Write something amazing...',
            }),
        ],
        content: content || '', // Handle null/undefined content
        editable,
        immediatelyRender: false, // Prevents SSR hydration mismatch
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm focus:outline-none max-w-none text-slate-800',
            },
        },
    });

    // Update content if changed externally (e.g. undo/redo from parent or initial load)
    useEffect(() => {
        if (editor && content !== editor.getHTML()) {
            // Only set content if it's materially different to avoid cursor jumps
            // Simple interaction check or just trust hydration
            if (editor.getText() === '' && content) {
                editor.commands.setContent(content);
            }
        }
    }, [content, editor]);

    if (!editor) {
        return null;
    }

    return (
        <div className="w-full h-full cursor-text" onMouseDown={(e) => e.stopPropagation()}>
            <BubbleMenu editor={editor} className="flex bg-white shadow-xl border border-slate-200 rounded-lg overflow-hidden">
                <MenuButton
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    isActive={editor.isActive('bold')}
                >
                    <Bold size={14} />
                </MenuButton>
                <MenuButton
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    isActive={editor.isActive('italic')}
                >
                    <Italic size={14} />
                </MenuButton>
                <MenuButton
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    isActive={editor.isActive('strike')}
                >
                    <Strikethrough size={14} />
                </MenuButton>
            </BubbleMenu>
            <EditorContent editor={editor} className="h-full min-h-[100px]" />
        </div>
    );
}

function MenuButton({ onClick, isActive, children }: { onClick: () => void; isActive: boolean; children: React.ReactNode }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "p-2 hover:bg-slate-100 transition-colors",
                isActive ? "text-blue-600 bg-blue-50" : "text-slate-600"
            )}
        >
            {children}
        </button>
    );
}
