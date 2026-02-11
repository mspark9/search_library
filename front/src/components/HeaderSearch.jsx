const HeaderSearch = ({
  searchTerm,
  setSearchTerm,
  onSearch,
  onNearbySearch,
  isLoading
}) => {
  return (
    <header className="header">
      <h1>도서관 검색</h1>
      <form onSubmit={onSearch} className="search-form">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="도서관명을 입력하세요"
          className="search-input"
        />
        <button type="submit" className="search-button" disabled={isLoading}>
          {isLoading ? '검색 중...' : '검색'}
        </button>
      </form>
      <button
        className="nearby-button"
        onClick={onNearbySearch}
        disabled={isLoading}
      >
        {isLoading ? '검색 중...' : '내 주변 도서관'}
      </button>
    </header>
  )
}

export default HeaderSearch
