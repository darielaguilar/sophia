import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import { StarterKit } from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extension-placeholder';
import { BubbleMenu as BubbleMenuExtension } from '@tiptap/extension-bubble-menu';
import { FontFamily } from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import { Link } from '@tiptap/extension-link';
import { Underline } from '@tiptap/extension-underline';
import { Highlight } from '@tiptap/extension-highlight';
import { TextAlign } from '@tiptap/extension-text-align';
import { Extension } from '@tiptap/core';
import DOMPurify from 'dompurify';
import {
    Bold,
    Italic,
    Strikethrough,
    Underline as UnderlineIcon,
    Link as LinkIcon,
    Highlighter,
    AlignCenter,
    AlignLeft,
    AlignRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

// Custom Font Size Extension
const FontSize = Extension.create({
    name: 'fontSize',
    addOptions() {
        return {
            types: ['textStyle'],
        }
    },
    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    fontSize: {
                        default: null,
                        parseHTML: element => element.style.fontSize.replace(/['"]+/g, ''),
                        renderHTML: attributes => {
                            if (!attributes.fontSize) return {}
                            return { style: `font-size: ${attributes.fontSize}` }
                        },
                    },
                },
            },
        ]
    },
        addCommands() {
            return {
                setFontSize: (fontSize: string) => ({ chain }: { chain: () => { setMark: (name: string, attrs: Record<string, unknown>) => { run: () => boolean } } }) => {
                    return chain().setMark('textStyle', { fontSize }).run()
                },
                unsetFontSize: () => ({ chain }: { chain: () => { setMark: (name: string, attrs: Record<string, unknown>) => { removeEmptyTextStyle: () => { run: () => boolean } } } }) => {
                    return chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run()
                },
            }
        },
});

interface TipTapEditorProps {
    content: string;
    onChange: (content: string) => void;
    editable?: boolean;
}

export default function TipTapEditor({ content, onChange, editable = true }: TipTapEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            TextStyle,
            FontFamily,
            FontSize,
            Underline,
            Highlight.configure({ multicolor: true }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-blue-500 underline cursor-pointer',
                },
            }),
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            BubbleMenuExtension,
            Placeholder.configure({
                placeholder: 'Write something amazing...',
            }),
        ],
        content: content || '', // Handle null/undefined content
        editable,
        immediatelyRender: false, // Prevents SSR hydration mismatch
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            const sanitizedHtml = DOMPurify.sanitize(html, {
                ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'span', 'br'],
                ALLOWED_ATTR: ['href', 'style', 'class', 'target']
            });
            onChange(sanitizedHtml);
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
            const sanitizedContent = DOMPurify.sanitize(content || '', {
                ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'span', 'br'],
                ALLOWED_ATTR: ['href', 'style', 'class']
            });
            if (editor.getText() === '' && sanitizedContent) {
                editor.commands.setContent(sanitizedContent);
            }
        }
    }, [content, editor]);

    if (!editor) {
        return null;
    }

    return (
        <div className="w-full h-full cursor-text" onMouseDown={(e) => e.stopPropagation()}>
            <BubbleMenu editor={editor} className="flex items-center bg-white shadow-xl border border-slate-200 rounded-lg overflow-hidden p-1 gap-0.5">
                {/* Font Family Selector */}
                <div className="flex items-center border-r border-slate-100 pr-0.5 mr-0.5">
                    <select
                        className="text-[10px] font-medium bg-transparent outline-none cursor-pointer hover:bg-slate-100 p-1.5 rounded appearance-none"
                        onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
                        value={editor.getAttributes('textStyle').fontFamily || 'Inter'}
                    >
                        <option value="Inter">Sans</option>
                        <option value="Merriweather">Serif</option>
                        <option value="JetBrains Mono">Mono</option>
                    </select>
                </div>

                {/* Font Size Selector */}
                <div className="flex items-center border-r border-slate-100 pr-0.5 mr-0.5">
                    <select
                        className="text-[10px] font-medium bg-transparent outline-none cursor-pointer hover:bg-slate-100 p-1.5 rounded appearance-none"
                        onChange={(e) => editor.chain().focus().setFontSize(e.target.value).run()}
                        value={editor.getAttributes('textStyle').fontSize || '14px'}
                    >
                        <option value="12px">XS</option>
                        <option value="14px">MD</option>
                        <option value="18px">LG</option>
                        <option value="24px">XL</option>
                        <option value="32px">2XL</option>
                    </select>
                </div>

                <MenuButton
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    isActive={editor.isActive('bold')}
                >
                    <Bold size={13} />
                </MenuButton>
                <MenuButton
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    isActive={editor.isActive('italic')}
                >
                    <Italic size={13} />
                </MenuButton>
                <MenuButton
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    isActive={editor.isActive('underline')}
                >
                    <UnderlineIcon size={13} />
                </MenuButton>
                <MenuButton
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    isActive={editor.isActive('strike')}
                >
                    <Strikethrough size={13} />
                </MenuButton>
                <MenuButton
                    onClick={() => editor.chain().focus().toggleHighlight().run()}
                    isActive={editor.isActive('highlight')}
                >
                    <Highlighter size={13} />
                </MenuButton>

                <div className="flex items-center border-l border-slate-100 pl-0.5 ml-0.5">
                    <MenuButton
                        onClick={() => editor.chain().focus().setTextAlign('left').run()}
                        isActive={editor.isActive({ textAlign: 'left' })}
                    >
                        <AlignLeft size={13} />
                    </MenuButton>
                    <MenuButton
                        onClick={() => editor.chain().focus().setTextAlign('center').run()}
                        isActive={editor.isActive({ textAlign: 'center' })}
                    >
                        <AlignCenter size={13} />
                    </MenuButton>
                    <MenuButton
                        onClick={() => editor.chain().focus().setTextAlign('right').run()}
                        isActive={editor.isActive({ textAlign: 'right' })}
                    >
                        <AlignRight size={13} />
                    </MenuButton>
                </div>

                <MenuButton
                    onClick={() => {
                        const url = window.prompt('URL');
                        if (url) {
                            const sanitizedUrl = DOMPurify.sanitize(url, { ALLOWED_TAGS: [] });
                            if (sanitizedUrl) {
                                editor.chain().focus().setLink({ href: sanitizedUrl }).run();
                            }
                        } else if (url === '') {
                            editor.chain().focus().unsetLink().run();
                        }
                    }}
                    isActive={editor.isActive('link')}
                >
                    <LinkIcon size={13} />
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
