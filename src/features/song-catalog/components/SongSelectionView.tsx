import type { CSSProperties, KeyboardEvent } from 'react';
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CatalogSheet } from '../types';
import { getSheetKey, sheetLevelLabel } from '../utils/sheetIdentity';
import SongSheetInfo from './SongSheetInfo';
import useReducedMotion from '../../../hooks/useReducedMotion';
import { motion } from '../../../motion/tokens';
import { playCatalogMotion, useCatalogFade } from '../hooks/useCatalogMotion';
import useWheelSelection from '../../../hooks/useWheelSelection';

export const SELECTION_ROW_HEIGHT = 48;
const OVERSCAN = 4;

// Each scroll step still selects one chart. Pin the first and last pages to
// their respective edges instead of filling half the viewport with padding.
function contentTop(top: number, height: number, count: number) {
  const centerOffset = (height - SELECTION_ROW_HEIGHT) / 2;
  return Math.max(0, Math.min(top - centerOffset, count * SELECTION_ROW_HEIGHT - height));
}

interface Props {
  sheets: CatalogSheet[];
  gameId: string;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  onOpen: (sheet: CatalogSheet) => void;
}

export default function SongSelectionView({ sheets, gameId, selectedKey, onSelect, onOpen }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const movement = useRef<Animation | null>(null);
  const reducedMotion = useReducedMotion();
  const lastScrolledKey = useRef<string | null>(null);
  const previousSheets = useRef(sheets);
  const [viewport, setViewport] = useState({ height: 432, top: 0 });
  const listId = useId();
  const { keys, indices, songs } = useMemo(() => {
    const keys = sheets.map((sheet) => getSheetKey(sheet, gameId));
    const indices = new Map(keys.map((key, index) => [key, index]));
    const songs = new Map<string, CatalogSheet[]>();
    for (const sheet of sheets) {
      const songKey = JSON.stringify([sheet.songId, sheet.songType, sheet.songVersion]);
      const siblings = songs.get(songKey) || [];
      siblings.push(sheet);
      songs.set(songKey, siblings);
    }
    return { keys, indices, songs };
  }, [sheets, gameId]);
  const selectedIndex = indices.get(selectedKey || '') ?? 0;
  const selected = sheets[selectedIndex];
  const hasSelection = Boolean(selected);
  const padding = Math.max(0, (viewport.height - SELECTION_ROW_HEIGHT) / 2);
  const rowOffset = viewport.top - contentTop(viewport.top, viewport.height, sheets.length);
  const center = Math.max(0, Math.min(sheets.length - 1, Math.round(viewport.top / SELECTION_ROW_HEIGHT)));
  const radius = Math.ceil(viewport.height / SELECTION_ROW_HEIGHT / 2) + OVERSCAN;
  const start = Math.max(0, center - radius);
  const end = Math.min(sheets.length, center + radius + 1);
  const visibleIndices = Array.from({ length: end - start }, (_, offset) => start + offset);
  // Keep aria-activedescendant mounted while a controlled selection catches up to scrolling.
  if (selected && (selectedIndex < start || selectedIndex >= end)) visibleIndices.push(selectedIndex);
  useCatalogFade(previewRef, keys[selectedIndex], lastScrolledKey.current !== selectedKey);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => setViewport((current) => ({ ...current, height: list.clientHeight || 432 }));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [hasSelection]);

  useLayoutEffect(() => {
    const list = listRef.current;
    const windowNode = windowRef.current;
    const transform = windowNode ? getComputedStyle(windowNode).transform : '';
    const matrix = transform.match(/^matrix(3d)?\((.+)\)$/);
    const translation = matrix ? Number(matrix[2].split(',')[matrix[1] ? 13 : 5]) || 0 : 0;
    movement.current?.cancel();
    movement.current = null;
    if (!list) return;
    if (previousSheets.current !== sheets) lastScrolledKey.current = null;
    previousSheets.current = sheets;
    if (lastScrolledKey.current === selectedKey) return;
    const top = selectedIndex * SELECTION_ROW_HEIGHT;
    const delta = contentTop(top, viewport.height, sheets.length)
      - contentTop(list.scrollTop, viewport.height, sheets.length);
    const distance = Math.max(-SELECTION_ROW_HEIGHT, Math.min(SELECTION_ROW_HEIGHT, delta + translation));
    list.scrollTop = top;
    setViewport((current) => current.top === top ? current : { ...current, top });
    if (!reducedMotion && distance !== 0) {
      movement.current = playCatalogMotion(windowNode,
        [{ transform: `translateY(${distance}px)` }, { transform: 'translateY(0)' }], {
          duration: motion.duration.fast, easing: motion.easing.move,
        });
    }
  }, [selectedKey, selectedIndex, sheets, reducedMotion, viewport.height]);
  useLayoutEffect(() => () => { movement.current?.cancel(); }, []);

  const choose = (index: number) => {
    lastScrolledKey.current = null;
    onSelect(keys[(index + sheets.length) % sheets.length]);
  };
  useWheelSelection(listRef, (direction) => choose(selectedIndex + direction), {
    enabled: sheets.length > 1, resetKey: gameId,
  });
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !selected) return;
    switch (event.key) {
      case 'ArrowUp': event.preventDefault(); choose(selectedIndex - 1); break;
      case 'ArrowDown': event.preventDefault(); choose(selectedIndex + 1); break;
      case 'Home': event.preventDefault(); choose(0); break;
      case 'End': event.preventDefault(); choose(sheets.length - 1); break;
      case 'PageUp': event.preventDefault(); choose(Math.max(0, selectedIndex - 8)); break;
      case 'PageDown': event.preventDefault(); choose(Math.min(sheets.length - 1, selectedIndex + 8)); break;
      case 'Enter': case ' ': event.preventDefault(); onOpen(selected); break;
    }
  };

  if (!selected) return <p className="song-catalog-empty" role="status">无结果，请调整或清空筛选条件。</p>;
  const siblings = songs.get(JSON.stringify([selected.songId, selected.songType, selected.songVersion])) || [];
  const available = new Set(siblings.map((item) => JSON.stringify([item.id, item.type])));
  return (
    <div className="song-selection">
      <div ref={previewRef} className="song-selection__preview">
        <SongSheetInfo sheet={selected} onOpen={() => onOpen(selected)} availableDifficulties={available}
          onChooseDifficulty={(id, type) => {
            const sibling = siblings.find((item) => item.id === id && item.type === type);
            if (sibling) { lastScrolledKey.current = null; onSelect(getSheetKey(sibling, gameId)); }
          }} />
      </div>
      <div className="song-selection__browse">
        <div className="song-selection__position" aria-live="polite">{(selectedIndex + 1).toLocaleString('zh-CN')} / {sheets.length.toLocaleString('zh-CN')}</div>
        <div ref={listRef} className="song-selection__list" role="listbox" tabIndex={0}
          style={{ maxHeight: sheets.length * SELECTION_ROW_HEIGHT }}
          aria-label="选曲列表" aria-activedescendant={`${listId}-${selectedIndex}`}
          onKeyDown={handleKeyDown}
          onScroll={(event) => {
            const top = event.currentTarget.scrollTop;
            setViewport((current) => ({ ...current, top }));
            // Ignore only the position of the current selection, never a stale scroll target.
            if (top === selectedIndex * SELECTION_ROW_HEIGHT) return;
            movement.current?.cancel();
            movement.current = null;
            const index = Math.min(sheets.length - 1, Math.max(0, Math.round(top / SELECTION_ROW_HEIGHT)));
            lastScrolledKey.current = keys[index];
            onSelect(keys[index]);
          }}>
          <div ref={windowRef} className="song-selection__window" role="presentation"
            style={{ height: sheets.length * SELECTION_ROW_HEIGHT + padding * 2 } as CSSProperties}>
            {visibleIndices.map((index) => {
              const sheet = sheets[index];
              return (
                <div key={keys[index]} id={`${listId}-${index}`} role="option"
                  aria-selected={index === selectedIndex} aria-setsize={sheets.length} aria-posinset={index + 1}
                  className={`song-selection__slot${index === selectedIndex ? ' is-selected' : ''}`}
                  style={{ top: rowOffset + index * SELECTION_ROW_HEIGHT }}
                  onClick={() => { choose(index); listRef.current?.focus(); onOpen(sheet); }}>
                  <div className="song-selection__row">
                    <span className="song-selection__marker" aria-hidden="true">{index === selectedIndex ? '›' : ''}</span>
                    <span className="song-selection__name" title={sheet.songTitle}>{sheet.songTitle || '未命名曲目'}</span>
                    <span className="song-selection__difficulty">
                      {new Set(sheet.songSheets.map((sibling) => sibling.type)).size > 1 && `${sheet.type.toUpperCase()} `}{sheet.difficulty}
                    </span>
                    <strong className="song-selection__level">{sheetLevelLabel(sheet)}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
