import type { ChangeEvent } from 'react';
import Button from './Button';
import SearchInput from './SearchInput';
import { CATEGORIES, CITIES, FORMATS, ORDER_OPTIONS, PAGE_SIZES, SORT_OPTIONS } from '../constants';
import type { EventQuery } from '../types';

interface FiltersPanelProps {
  query: EventQuery;
  onChange: (patch: Partial<EventQuery>) => void;
  onReset: () => void;
}

interface SelectProps {
  id: string;
  label: string;
  value: string | number;
  options: { value: string | number; label: string }[];
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
}

function Select({ id, label, value, options, onChange }: SelectProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select id={id} className="input capitalize" value={value} onChange={onChange}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function withAll(values: string[], all: string) {
  return [{ value: '', label: all }, ...values.map((v) => ({ value: v, label: v }))];
}

export default function FiltersPanel({ query, onChange, onReset }: FiltersPanelProps) {
  return (
    <section aria-label="Filters" className="card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
      <Select
        id="category"
        label="Category"
        value={query.category}
        options={withAll(CATEGORIES, 'All categories')}
        onChange={(e) => onChange({ category: e.target.value as EventQuery['category'] })}
      />
      <Select
        id="city"
        label="City"
        value={query.city}
        options={withAll(CITIES, 'All cities')}
        onChange={(e) => onChange({ city: e.target.value as EventQuery['city'] })}
      />
      <Select
        id="format"
        label="Format"
        value={query.format}
        options={withAll(FORMATS, 'Any format')}
        onChange={(e) => onChange({ format: e.target.value as EventQuery['format'] })}
      />
      <div className="grid grid-cols-2 gap-3">
        <SearchInput id="minPrice" label="Min price (₸)" type="number" value={query.minPrice} onSearch={(minPrice) => onChange({ minPrice })} />
        <SearchInput id="maxPrice" label="Max price (₸)" type="number" value={query.maxPrice} onSearch={(maxPrice) => onChange({ maxPrice })} />
      </div>
      <Select
        id="sort"
        label="Sort by"
        value={query.sort}
        options={SORT_OPTIONS}
        onChange={(e) => onChange({ sort: e.target.value as EventQuery['sort'] })}
      />
      <Select
        id="order"
        label="Order"
        value={query.order}
        options={ORDER_OPTIONS}
        onChange={(e) => onChange({ order: e.target.value as EventQuery['order'] })}
      />
      <Select
        id="pageSize"
        label="Per page"
        value={query.pageSize}
        options={PAGE_SIZES.map((size) => ({ value: size, label: String(size) }))}
        onChange={(e) => onChange({ pageSize: Number(e.target.value) })}
      />
      <div className="flex flex-col justify-end gap-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={query.available}
            onChange={(e) => onChange({ available: e.target.checked })}
          />
          Only available
        </label>
        <Button variant="outline" onClick={onReset}>
          Reset filters
        </Button>
      </div>
    </section>
  );
}
