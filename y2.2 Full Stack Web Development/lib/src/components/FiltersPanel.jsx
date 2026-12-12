import "../styles/FiltersPanel.css";

const FiltersPanel = ({
  search,
  setSearch,
  selectedCategories = [],
  setSelectedCategories,
  onApplyFilters
}) => {
  const categories = [
    "Interested",
    "Career",
    "Sports",
    "Music",
    "Information Technology",
    "Business",
    "Engineering",
    "Design",
    "Cybersecurity",
  ];

  const handleSelect = (event) => {
    const value = event.target.value;
    if (value && !selectedCategories.includes(value)) {
      setSelectedCategories(previousCategories => [...previousCategories, value]);
    }
  };

  const removeCategory = (category) => {
    setSelectedCategories(previousCategories => previousCategories.filter(categoryItem => categoryItem !== category));
  };

  return (
    <>
      <h3>Filters</h3>

      <label>Search events</label>
      <input
        type="text"
        placeholder="Enter event name"
        value={search}
        onChange={event => setSearch(event.target.value)}
      />

      <label>Select tags</label>
      <select onChange={handleSelect} defaultValue="">
        <option value="" disabled hidden>Select a tag</option>
        {categories.map(category => (
          <option key={category} value={category}>{category}</option>
        ))}
      </select>

      <label>Category tags:</label>
      <div className="tag-list">
        {selectedCategories.map(category => (
          <div className="tag" key={category}>
            <span
              className="tag-remove"
              onClick={() => removeCategory(category)}
            >
              ✖
            </span>
            <span>{category}</span>
          </div>
        ))}
      </div>

      <button className="apply-btn" onClick={onApplyFilters}>
        Apply Tags
      </button>
    </>
  );
};

export default FiltersPanel;
