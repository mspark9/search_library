import { useState, useEffect, useRef } from 'react'
import './App.css'
import HeaderSearch from './components/HeaderSearch'
import SearchResults from './components/SearchResults'
import MapView from './components/MapView'

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY';

const getLibKey = (lib) => {
  const lat = lib.lat != null ? Number(lib.lat).toFixed(6) : 'null'
  const lng = lib.lng != null ? Number(lib.lng).toFixed(6) : 'null'
  return `${lib.name}-${lat}-${lng}`
}

const createInfoWindowContent = (lib) => `
  <div style="padding: 10px; max-width: 300px;">
    <h3 style="margin: 0 9px 8px 0;">${lib.name}</h3>
    <p style="margin: 4px 0;"><strong>유형:</strong> ${lib.type}</p>
    <p style="margin: 4px 0;"><strong>주소:</strong> ${lib.address}</p>
    <p style="margin: 4px 0;"><strong>전화:</strong> ${lib.phone}</p>
    <p style="margin: 4px 0;"><strong>평일:</strong> ${lib.weekdayHours}</p>
    <p style="margin: 4px 0;"><strong>토요일:</strong> ${lib.saturdayHours}</p>
    ${lib.homepage ? `<a href="${lib.homepage}" target="_blank" class='homepage-link'>홈페이지 바로가기</a>` : ''}
  </div>
`

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [libraries, setLibraries] = useState([])
  const [selectedLibrary, setSelectedLibrary] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedLibraries, setSelectedLibraries] = useState(new Set())
  const mapRef = useRef(null)
  const googleMapRef = useRef(null)
  const markersRef = useRef([])
  const greenMarkersRef = useRef(new Map())

  useEffect(() => {
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&callback=initMap`
    script.async = true
    script.defer = true

    window.initMap = () => {
      googleMapRef.current = new window.google.maps.Map(mapRef.current, {
        center: { lat: 37.5299, lng: 126.9645 },
        zoom: 15,
      })
    }

    document.head.appendChild(script)

    return () => {
      document.head.removeChild(script)
      delete window.initMap
    }
  }, [])

  const clearMarkers = () => {
    markersRef.current.forEach(marker => marker.setMap(null))
    markersRef.current = []
  }

  const addMarkers = (libs) => {
    clearMarkers()

    if (!googleMapRef.current || libs.length === 0) return

    const bounds = new window.google.maps.LatLngBounds()

    libs.forEach(lib => {
      if (!lib.lat || !lib.lng || isNaN(lib.lat) || isNaN(lib.lng)) return

      const marker = new window.google.maps.Marker({
        position: { lat: lib.lat, lng: lib.lng },
        map: googleMapRef.current,
        title: lib.name,
      })

      const infoWindow = new window.google.maps.InfoWindow({
        content: createInfoWindowContent(lib)
      })

      marker.addListener('click', () => {
        infoWindow.open(googleMapRef.current, marker)
        setSelectedLibrary(lib)
      })

      markersRef.current.push(marker)
      bounds.extend({ lat: lib.lat, lng: lib.lng })
    })

    if (libs.length === 1) {
      googleMapRef.current.setCenter({ lat: libs[0].lat, lng: libs[0].lng })
      googleMapRef.current.setZoom(15)
    } else {
      googleMapRef.current.fitBounds(bounds)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchTerm.trim()) return

    setIsLoading(true)
    try {
      const response = await fetch(
        `http://localhost:5000/api/libraries/search?name=${encodeURIComponent(searchTerm)}`
      )
      const data = await response.json()
      setLibraries(data)
      addMarkers(data)
    } catch (error) {
      console.error('검색 오류:', error)
      alert('검색 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleNearbySearch = () => {
    if (!navigator.geolocation) {
      alert('브라우저가 위치 정보를 지원하지 않습니다.')
      return
    }

    setIsLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        try {
          const response = await fetch(
            `http://localhost:5000/api/libraries/nearby?lat=${latitude}&lng=${longitude}&radius=5`
          )
          const data = await response.json()
          setLibraries(data)
          addMarkers(data)

          if (googleMapRef.current) {
            googleMapRef.current.setCenter({ lat: latitude, lng: longitude })
          }
        } catch (error) {
          console.error('검색 오류:', error)
          alert('주변 도서관 검색 중 오류가 발생했습니다.')
        } finally {
          setIsLoading(false)
        }
      },
      (error) => {
        setIsLoading(false)
        alert('위치 정보를 가져올 수 없습니다: ' + error.message)
      }
    )
  }

  const handleLibraryClick = (lib) => {
    const libKey = getLibKey(lib)
    const isCurrentlySelected = selectedLibraries.has(libKey)

    if (isCurrentlySelected) {
      const greenMarker = greenMarkersRef.current.get(libKey)
      if (greenMarker) {
        greenMarker.setMap(null)
        greenMarkersRef.current.delete(libKey)
      }
      setSelectedLibraries(prev => {
        const newSet = new Set(prev)
        newSet.delete(libKey)
        return newSet
      })
    } else {
      if (googleMapRef.current && lib.lat && lib.lng) {
        const createPinIcon = (color = '#4CAF50') => {
          const svg = `
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="48" viewBox="0 0 32 48">
              <path fill="${color}" stroke="#FFFFFF" stroke-width="2"
                    d="M16 0C7.163 0 0 7.163 0 16c0 13 16 32 16 32s16-19 16-32C32 7.163 24.837 0 16 0z"/>
              <circle cx="16" cy="16" r="6" fill="#FFFFFF"/>
            </svg>
          `;

          return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
        };

        const greenMarker = new window.google.maps.Marker({
          position: { lat: lib.lat, lng: lib.lng },
          map: googleMapRef.current,
          title: lib.name,
          icon: {
            url: createPinIcon('#4CAF50'),
            scaledSize: new window.google.maps.Size(32, 48),
            anchor: new window.google.maps.Point(16, 48) // 핀의 끝부분 위치
          }
        })

        const infoWindow = new window.google.maps.InfoWindow({
          content: createInfoWindowContent(lib)
        })

        greenMarker.addListener('click', () => {
          infoWindow.open(googleMapRef.current, greenMarker)
        })

        greenMarkersRef.current.set(libKey, greenMarker)
      }
      setSelectedLibraries(prev => {
        const newSet = new Set(prev)
        newSet.add(libKey)
        return newSet
      })
    }

    setSelectedLibrary(lib)
    if (googleMapRef.current) {
      googleMapRef.current.setCenter({ lat: lib.lat, lng: lib.lng })
      googleMapRef.current.setZoom(15)
    }
  }

  return (
    <div className="app">
      <HeaderSearch
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onSearch={handleSearch}
        onNearbySearch={handleNearbySearch}
        isLoading={isLoading}
      />

      <div className="content">
        <SearchResults
          libraries={libraries}
          selectedLibraries={selectedLibraries}
          onLibraryClick={handleLibraryClick}
          getLibKey={getLibKey}
        />

        <MapView ref={mapRef} />
      </div>
    </div>
  )
}

export default App
