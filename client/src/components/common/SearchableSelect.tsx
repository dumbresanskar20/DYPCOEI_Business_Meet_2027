import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

interface SearchableSelectProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  onChange: (value: string) => void;
}

export function SearchableSelect({
  id,
  label,
  value,
  options,
  placeholder = 'Select an option',
  required = false,
  error,
  onChange,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setSearch('');
    }
  }, [open]);

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, search]);

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy-dark">
        {label} {required && <span className="text-red-600">*</span>}
      </label>

      <button
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex w-full items-center justify-between rounded-md border bg-white px-3.5 py-2.5 text-left text-sm transition-colors ${
          error
            ? 'border-red-500 focus:border-red-600'
            : 'border-slate-300 hover:border-navy-royal focus:border-navy-primary'
        }`}
      >
        <span className={value ? 'text-navy-dark' : 'text-slate-400'}>
          {value || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute z-30 mt-1.5 w-full rounded-md border border-gold-royal/50 bg-white shadow-xl">
          <div className="border-b border-slate-200 p-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setOpen(false);
                }}
                placeholder={`Search ${label.toLowerCase()}...`}
                aria-label={`Search ${label}`}
                className="w-full rounded border border-slate-200 bg-ivory/40 py-1.5 pr-3 pl-8 text-sm text-navy-dark focus:border-navy-primary focus:outline-none"
              />
            </div>
          </div>

          <ul
            role="listbox"
            aria-label={label}
            className="max-h-56 overflow-y-auto py-1 text-sm"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3.5 py-2.5 text-center text-xs text-slate-500">
                No matching options found.
              </li>
            ) : (
              filteredOptions.map((option) => {
                const selected = option === value;
                return (
                  <li
                    key={option}
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(option);
                      setOpen(false);
                    }}
                    className={`flex cursor-pointer items-center justify-between px-3.5 py-2 transition-colors ${
                      selected
                        ? 'bg-navy-primary font-medium text-gold-light'
                        : 'text-navy-dark hover:bg-ivory'
                    }`}
                  >
                    <span>{option}</span>
                    {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}

      {error && (
        <p className="mt-1 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
