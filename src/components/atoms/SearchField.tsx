import React from "react";
import useFilterStore from "../../store/useFilterStore";

interface SearchBoxInfo {
  label: string;
}

const SearchField: React.FC<SearchBoxInfo> = ({ label }) => {
  const { searchWord, setSearch } = useFilterStore();

  return (
    <input
      id="search-input"
      type="search"
      className="ae-field"
      value={searchWord}
      onChange={(e) => setSearch(e.target.value)}
      placeholder={label}
      aria-label={label}
    />
  );
};

export default SearchField;
