import mapboxgl from 'mapbox-gl';
import { TokenManager } from './TokenManager.ts';
import { AnalysisResults, CountryData, GeoJSONFeature } from './types.ts';
import { safeStringify } from '../../utils/safeStringify.ts';

export class MapController {
  public map: any = null;
  public engine: 'mapbox' | 'google' = 'mapbox';
  public markers: any[] = [];

  async initialize(containerId: string) {
    const mapboxToken = TokenManager.get(TokenManager.KEYS.MAPBOX);
    const googleToken = TokenManager.get(TokenManager.KEYS.GOOGLE_MAPS) || TokenManager.get(TokenManager.KEYS.GEMINI);
    
    if (googleToken) {
      this.engine = 'google';
    } else if (mapboxToken) {
      this.engine = 'mapbox';
    } else {
      console.warn('No map tokens found. Please add one in settings.');
      return;
    }

    if (this.engine === 'google') {
      await this.initGoogleMaps(googleToken!, containerId);
    } else {
      this.initMapbox(mapboxToken!, containerId);
    }
  }

  setMapboxFOV(map: mapboxgl.Map, fov: number) {
    try {
      if (!map || !(map as any).transform) return;
      const transform = (map as any).transform;
      if (typeof transform._fov !== 'undefined') {
        transform._fov = fov;
      } else if (typeof transform.fov !== 'undefined') {
        transform.fov = fov;
      }
      if (typeof transform._calcMatrices === 'function') {
        transform._calcMatrices();
      }
      if (typeof map.triggerRepaint === 'function') {
        map.triggerRepaint();
      }
    } catch (e) {
      console.warn('setMapboxFOV failed (non-fatal):', e);
    }
  }

  initMapbox(token: string, containerId: string) {
    mapboxgl.accessToken = token;
    this.map = new mapboxgl.Map({
      container: containerId,
      style: 'mapbox://styles/landsurveyors/cmdxseqnc009m01s7f8thbezd',
      center: [-98.5795, 39.8283],
      zoom: 3.5
    });

    this.map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'top-right');
    this.map.addControl(new mapboxgl.ScaleControl({ maxWidth: 100, unit: 'metric' }), 'bottom-left');

    this.map.on('load', () => {
      this.setMapboxFOV(this.map, 0.8);
    });
  }

  async initGoogleMaps(apiKey: string, containerId: string) {
    if (!(window as any).google?.maps?.maps3d) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=beta&libraries=maps3d`;
      document.head.appendChild(script);
      await new Promise(resolve => script.onload = resolve);
    }

    if (!(window as any).google?.maps?.maps3d) {
      console.error('Google Maps 3D library failed to load.');
      return;
    }

    this.map = new (window as any).google.maps.maps3d.Map3DElement({
      center: { lat: 39.8283, lng: -98.5795, altitude: 10000000 },
      range: 10000000,
      tilt: 0
    });
    
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = '';
      container.appendChild(this.map);
    }
  }

  flyToCountry(country: CountryData) {
    if (!this.map) return;
    
    const isIsland = country.isSIDS || country.name.toLowerCase().includes('island');
    const targetZoom = isIsland ? 11 : 5;
    const targetTilt = isIsland ? 65 : 0;
    const targetAltitude = isIsland ? 15000 : 500000;

    if (this.engine === 'google') {
      this.map.center = { lat: country.lat, lng: country.lng, altitude: targetAltitude };
      this.map.range = targetAltitude;
      this.map.tilt = targetTilt || 45;
    } else {
      this.map.flyTo({
        center: [country.lng, country.lat],
        zoom: targetZoom,
        pitch: targetTilt,
        bearing: isIsland ? -25 : 0,
        duration: 3000,
        essential: true
      });
    }
  }

  visualize(results: AnalysisResults, onMarkerClick: (feature: GeoJSONFeature, index: number, contextQuery?: string) => void) {
    if (!this.map || !results.layers) return;

    if (this.engine === 'google') {
      this.visualizeGoogle(results, onMarkerClick);
    } else {
      this.visualizeMapbox(results, onMarkerClick);
    }
  }

  visualizeMapbox(results: AnalysisResults, onMarkerClick: (feature: GeoJSONFeature, index: number, contextQuery?: string) => void) {
    if (this.map.getLayer('query-results')) {
      this.map.removeLayer('query-results');
    }
    if (this.map.getSource('query-results')) {
      this.map.removeSource('query-results');
    }

    if (this.markers) {
      this.markers.forEach(marker => marker.remove());
    }
    this.markers = [];

    this.map.addSource('query-results', {
      type: 'geojson',
      data: results.layers
    });

    const firstFeature = results.layers.features[0];
    const geometryType = firstFeature?.geometry?.type as any;

    if (geometryType === 'Polygon' || geometryType === 'MultiPolygon' || geometryType === 'LineString') {
      this.map.on('mouseenter', 'query-results', () => {
        this.map.getCanvas().style.cursor = 'pointer';
      });

      this.map.on('mouseleave', 'query-results', () => {
        this.map.getCanvas().style.cursor = '';
      });

      this.map.on('click', 'query-results', (e: any) => {
        const feature = e.features[0];
        if (!feature) return;

        const popupContent = `
          <div class="mapbox-popup-content">
            <h4 class="popup-title">${feature.properties.name || 'Region Interest'}</h4>
            <p class="popup-desc">${feature.properties.description || 'Spatial footprint indicating localized sustainability patterns.'}</p>
            <button class="popup-action-btn" id="polygon-insights-btn" style="margin-top: 8px;">
              View Dynamic Insights for This Area
            </button>
          </div>
        `;

        const popup = new mapboxgl.Popup({ offset: [0, -10], className: 'custom-mapbox-popup' })
          .setLngLat(e.lngLat)
          .setHTML(popupContent)
          .addTo(this.map);

        this.map.flyTo({
          center: e.lngLat,
          pitch: 60,
          bearing: -20,
          zoom: this.map.getZoom() + 1.5,
          duration: 1500,
          essential: true
        });

        setTimeout(() => {
          const btn = document.getElementById('polygon-insights-btn');
          if (btn) {
            btn.addEventListener('click', () => {
              const contextQuery = `Provide detailed sustainability insights and metrics specific to ${feature.properties.name || 'this region'} including local environmental data, demographic patterns, and infrastructure status.`;
              const featureIndex = results.layers.features.findIndex(f => 
                safeStringify(f.geometry.coordinates) === safeStringify(feature.geometry.coordinates)
              );
              onMarkerClick(feature, featureIndex >= 0 ? featureIndex : 0, contextQuery);
              popup.remove();
            });
          }
        }, 100);
      });
    }

    if (geometryType === 'Point') {
      results.layers.features.forEach((feature, idx) => {
        const el = document.createElement('div');
        el.className = 'custom-marker';
        el.innerHTML = `
          <div class="marker-pulse"></div>
          <div class="marker-dot"></div>
        `;

        const marker = new mapboxgl.Marker(el)
          .setLngLat(feature.geometry.coordinates)
          .addTo(this.map);

        const popupContent = document.createElement('div');
        popupContent.className = 'mapbox-popup-content';
        popupContent.innerHTML = `
          <h4 class="popup-title">${feature.properties.name || `Location ${idx + 1}`}</h4>
          <p class="popup-desc">${feature.properties.description ? feature.properties.description.substring(0, 80) + '...' : 'Geospatial intelligence point.'}</p>
          <button class="popup-action-btn" id="popup-btn-${idx}">View Detailed Insights</button>
        `;

        const popup = new mapboxgl.Popup({ offset: 25, className: 'custom-mapbox-popup' })
          .setDOMContent(popupContent);

        marker.setPopup(popup);

        popup.on('open', () => {
          const btn = document.getElementById(`popup-btn-${idx}`);
          if (btn) {
            btn.addEventListener('click', () => {
              onMarkerClick(feature, idx);
              popup.remove();
            });
          }
        });

        this.markers.push(marker);
      });
    } else if (geometryType === 'Polygon' || geometryType === 'MultiPolygon') {
      this.map.addLayer({
        id: 'query-results',
        type: 'fill',
        source: 'query-results',
        paint: {
          'fill-color': '#4ade80',
          'fill-opacity': 0.4,
          'fill-outline-color': '#4ade80'
        }
      });
    }

    if (results.layers.features.length > 0) {
      const bounds = new mapboxgl.LngLatBounds();
      results.layers.features.forEach(feature => {
        if (feature.geometry.type === 'Point') {
          bounds.extend(feature.geometry.coordinates);
        } else if (feature.geometry.type === 'Polygon') {
          feature.geometry.coordinates[0].forEach((coord: any) => bounds.extend(coord));
        }
      });
      this.map.fitBounds(bounds, { padding: 50, duration: 1000 });
    }
  }

  visualizeGoogle(results: AnalysisResults, onMarkerClick: (feature: GeoJSONFeature, index: number, contextQuery?: string) => void) {
    if (this.markers) {
      this.markers.forEach(m => m.remove ? m.remove() : null);
    }
    this.markers = [];

    results.layers.features.forEach((feature, idx) => {
      if (feature.geometry.type === 'Point') {
        const marker = new (window as any).google.maps.maps3d.Marker3DElement({
          position: { lat: feature.geometry.coordinates[1], lng: feature.geometry.coordinates[0], altitude: 100 },
          altitudeMode: 'RELATIVE_TO_GROUND'
        });
        
        marker.addEventListener('gmp-click', () => {
           onMarkerClick(feature, idx);
        });

        this.map.appendChild(marker);
        this.markers.push(marker);
      }
    });

    if (results.layers.features.length > 0) {
      const first = results.layers.features[0].geometry.coordinates;
      this.map.center = { lat: first[1], lng: first[0], altitude: 5000 };
      this.map.range = 5000;
      this.map.tilt = 45;
    }
  }

  flyToFeature(feature: GeoJSONFeature) {
    if (!this.map || !feature) return;

    const geomType = feature.geometry.type;
    let center: [number, number];

    if (geomType === 'Point') {
      center = feature.geometry.coordinates;
    } else if (geomType === 'Polygon') {
      const coords = feature.geometry.coordinates[0];
      const sum = coords.reduce((acc: [number, number], coord: [number, number]) => {
        return [acc[0] + coord[0], acc[1] + coord[1]];
      }, [0, 0]);
      center = [sum[0] / coords.length, sum[1] / coords.length];
    } else {
      return;
    }

    if (this.engine === 'mapbox') {
      this.map.flyTo({
        center: center,
        zoom: 12,
        pitch: 45,
        bearing: -15,
        duration: 2000,
        essential: true
      });
    } else if (this.engine === 'google') {
      this.map.center = { lat: center[1], lng: center[0], altitude: 3000 };
      this.map.range = 3000;
      this.map.tilt = 45;
    }
  }

  remove() {
    if (this.markers) {
      this.markers.forEach(marker => {
        if (marker.remove) marker.remove();
      });
    }
    this.markers = [];
    if (this.map) {
      try {
        if (this.map.remove) this.map.remove();
      } catch (e) {
        console.warn('Error removing map:', e);
      }
      this.map = null;
    }
  }
}
