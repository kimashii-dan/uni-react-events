import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { SEARCH_DEBOUNCE_MS } from '../constants';

interface SearchInputProps {
  id: string;
  label: string;
  value: string;
  onSearch: (value: string) => void;
  type?: 'search' | 'number';
  placeholder?: string;
}

export default function SearchInput({ id, label, value, onSearch, type = 'search', placeholder }: SearchInputProps) {
  const [text, setText] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  const debounced = useDebounce(text, SEARCH_DEBOUNCE_MS);
  const onSearchRef = useRef(onSearch);

  if (value !== syncedValue) {
    setSyncedValue(value);
    if (value !== text.trim()) setText(value);
  }

  useEffect(() => {
    onSearchRef.current = onSearch;
  });

  useEffect(() => {
    onSearchRef.current(debounced.trim());
  }, [debounced]);

  return (
    <div className="field">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type}
        min={type === 'number' ? 0 : undefined}
        inputMode={type === 'number' ? 'numeric' : undefined}
        className="input"
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
      />
    </div>
  );
}
