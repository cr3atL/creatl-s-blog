import React from 'react';

const VIEWS = [
  { key: 'selection', label: '选曲' },
  { key: 'grid', label: '网格' },
  { key: 'detail', label: '详情' },
  { key: 'summary', label: '摘要' },
];

const SORT_DIR_LABELS = {
  ASC: '升序',
  DESC: '降序',
};

const SongToolbar = ({
  view,
  setView,
  sortBy,
  setSortBy,
  sortDir,
  setSortDir,
  activeFilterCount,
  onOpenFilter,
  onClearFilters,
  resultCount,
  sortOptions,
}) => {
  const options = sortOptions && sortOptions.length > 0
    ? sortOptions
    : [{ key: 'internalLevelValue', label: '定数' }];

  return (
    <div className="song-catalog-toolbar">
      <div className="song-catalog-toolbar__row">
        <div
          className="song-catalog-toolbar__views"
          role="group"
          aria-label="视图模式"
        >
          {VIEWS.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={view === option.key}
              className={
                view === option.key
                  ? 'song-catalog-toolbar__view is-active'
                  : 'song-catalog-toolbar__view'
              }
              onClick={() => setView(option.key)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className="song-catalog-toolbar__row">
        <div className="song-catalog-toolbar__sort">
          <label
            className="song-catalog-toolbar__sort-label"
            htmlFor="song-catalog-sort"
          >
            排序
          </label>
          <select
            id="song-catalog-sort"
            className="song-catalog-toolbar__select"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            {options.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="song-catalog-toolbar__sort-dir"
            onClick={() => setSortDir(sortDir === 'ASC' ? 'DESC' : 'ASC')}
            aria-label={`排序方向，当前为${SORT_DIR_LABELS[sortDir]}，点击切换`}
          >
            <span aria-hidden="true">{sortDir === 'ASC' ? '↑' : '↓'}</span>
            <span>{SORT_DIR_LABELS[sortDir]}</span>
          </button>
        </div>
        <button
          type="button"
          className="song-catalog-toolbar__action"
          onClick={onOpenFilter}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M2 6H5M9 6H18M2 14H11M15 14H18" />
            <circle cx="7" cy="6" r="2"/><circle cx="13" cy="14" r="2"/>
          </svg>
          筛选{activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
        </button>
        {activeFilterCount > 0 && <button
          type="button"
          className="song-catalog-toolbar__reset"
          onClick={onClearFilters}
        >
          清空
        </button>}
        <span className="sr-only" aria-live="polite">
          {resultCount} 个结果
        </span>
      </div>
    </div>
  );
};

export default SongToolbar;
