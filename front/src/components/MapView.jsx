import { forwardRef } from 'react'

const MapView = forwardRef((props, ref) => {
  return (
    <main className="map-container">
      <div ref={ref} className="map"></div>
    </main>
  )
})

MapView.displayName = 'MapView'

export default MapView
