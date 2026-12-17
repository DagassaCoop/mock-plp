'use client';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import type { Category } from '@/entities/category';
import { Button } from '@/shared/ui';
import { useCategoryParam } from '../model/useCategoryParam';

type CategoryFilterProps = { categories: Category[] };

const ALL_VALUE = '';

const chipClasses =
  'inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-4 text-sm font-medium text-fg transition-colors duration-150 hover:bg-surface-muted data-pressed:border-primary data-pressed:bg-primary data-pressed:text-on-primary data-pressed:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5l3 3 7-7" />
    </svg>
  );
}

function FilterChip({ value, label, pressed }: { value: string; label: string; pressed: boolean }) {
  return (
    <Toggle value={value} className={chipClasses}>
      {pressed ? <CheckIcon /> : null}
      {label}
    </Toggle>
  );
}

export function CategoryFilter({ categories }: CategoryFilterProps) {
  const { category, setCategory, clear } = useCategoryParam(categories);
  const activeValue = category ?? ALL_VALUE;

  function handleValueChange(next: string[]) {
    const picked = next.find((value) => value !== activeValue);
    setCategory(picked ? picked : null);
  }

  return (
    <nav aria-label="Product filters" className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-0 flex-1">
        <ToggleGroup
          aria-label="Filter by category"
          value={[activeValue]}
          onValueChange={handleValueChange}
          className="flex gap-2 overflow-x-auto p-1 pr-8"
        >
          <FilterChip value={ALL_VALUE} label="All" pressed={activeValue === ALL_VALUE} />
          {categories.map((item) => (
            <FilterChip key={item.value} value={item.value} label={item.label} pressed={activeValue === item.value} />
          ))}
        </ToggleGroup>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-r from-transparent to-surface"
        />
      </div>
      {category !== null ? (
        <Button variant="ghost" onClick={clear}>
          Clear filter
        </Button>
      ) : null}
    </nav>
  );
}
