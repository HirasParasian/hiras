import React, { useEffect, useRef } from 'react';
import { useToast } from '../context/ToastContext';

/**
 * Renders sanitized HTML content from Tiptap with automatic copy buttons on <pre> code blocks.
 */
export default function ProseContent({ html, className = '' }) {
  const containerRef = useRef(null);
  const { showToast } = useToast();

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const preBlocks = root.querySelectorAll('pre');
    const cleanups = [];

    preBlocks.forEach((pre) => {
      if (pre.querySelector('[data-copy-code]')) return;

      pre.style.position = 'relative';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-copy-code', 'true');
      btn.textContent = 'Salin';
      btn.className =
        'absolute top-2 right-2 px-2.5 py-1 rounded-md text-[11px] font-sans font-medium bg-zinc-800 hover:bg-orange-700 text-zinc-200 border border-zinc-700 transition-colors cursor-pointer';

      const handleCopy = async () => {
        const codeEl = pre.querySelector('code');
        const text = codeEl ? codeEl.innerText : pre.innerText;
        if (!navigator.clipboard) return;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = 'Disalin!';
          showToast('Potongan kode disalin.');
          setTimeout(() => {
            btn.textContent = 'Salin';
          }, 1800);
        } catch {
          showToast('Gagal menyalin kode.', 'error');
        }
      };

      btn.addEventListener('click', handleCopy);
      pre.appendChild(btn);

      cleanups.push(() => {
        btn.removeEventListener('click', handleCopy);
        btn.remove();
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [html, showToast]);

  return (
    <div
      ref={containerRef}
      className={`ProseMirror max-w-[72ch] text-zinc-800 dark:text-zinc-200 text-base leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
