import { SearchIcon } from "./Icons";

export function SearchBox({ defaultValue = "", autoFocus = false }: { defaultValue?: string; autoFocus?: boolean }) {
  return (
    <form action="/search" method="get" role="search" className="search">
      <SearchIcon className="search__icon" />
      <label htmlFor="q" className="visually-hidden">
        Search templates
      </label>
      <input
        id="q"
        name="q"
        type="search"
        className="search__input"
        placeholder="Dig up a template: api, python, go…"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        autoComplete="off"
        spellCheck={false}
      />
      <button type="submit" className="btn btn--sm">
        Search
      </button>
    </form>
  );
}
