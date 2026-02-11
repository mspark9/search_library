const SearchResults = ({
  libraries,
  selectedLibraries,
  onLibraryClick,
  getLibKey
}) => {
  return (
    <aside className="sidebar">
      <h2>검색 결과 ({libraries.length})</h2>
      <ul className="library-list">
        {libraries.map((lib, index) => {
          const libKey = getLibKey(lib)
          const isMarked = selectedLibraries.has(libKey)
          return (
            <li
              key={index}
              className={`library-item ${isMarked ? 'marked' : ''}`}
              onClick={() => onLibraryClick(lib)}
            >
              <h3>{isMarked && <span className="marker-icon">📍</span>}{lib.name}</h3>
              <p>{lib.address}</p>
              <p className="lib-type">{lib.type}</p>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

export default SearchResults
