import { TokenManager } from './TokenManager.js';

import { safeStringify } from './utils.js';

export class MapController {
  constructor() {
    this.map = null;
    this.engine = 'mapbox'; // 'mapbox' or 'google'
    this.googleMap = null;
    this.markers = [];
  }

  async initialize() {
    const mapboxToken = TokenManager.get(TokenManager.KEYS.MAPBOX);
    const googleToken = TokenManager.get(TokenManager.KEYS.GOOGLE_MAPS) || TokenManager.get(TokenManager.KEYS.GEMINI);
    
    // Default engine selection - Prioritize Mapbox as requested
    if (mapboxToken) {
      this.engine = 'mapbox';
    } else if (googleToken) {
      this.engine = 'google';
    } else {
      console.warn('No map tokens found. Please add one in settings.');
      return;
    }

    if (this.engine === 'google') {
      await this.initGoogleMaps(googleToken);
    } else {
      this.initMapbox(mapboxToken);
    }
  }

  /**
   * Sets the internal Mapbox "field of view" (FOV) by touching the internal Transform.
   * Accepts fov in radians (e.g., ~0.8 for wide, ~0.4 for telephoto).
   * Note: This uses undocumented internals and is guarded with try/catch.
   */
  setMapboxFOV(map, fov) {
    try {
      if (!map || !map.transform) return;
      // write the internal _fov value if available
      if (typeof map.transform._fov !== 'undefined') {
        map.transform._fov = fov;
      } else if (typeof map.transform.fov !== 'undefined') {
        // some builds may expose fov differently
        map.transform.fov = fov;
      }
      // Recompute matrices and force a repaint if those helpers exist
      if (typeof map.transform._calcMatrices === 'function') {
        map.transform._calcMatrices();
      }
      if (typeof map.triggerRepaint === 'function') {
        map.triggerRepaint();
      } else if (map.repaint) {
        map.repaint();
      }
    } catch (e) {
      console.warn('setMapboxFOV failed (non-fatal):', e);
    }
  }

  initMapbox(token) {
    mapboxgl.accessToken = token;
    this.map = new mapboxgl.Map({
      container: 'map-container',
      style: 'mapbox://styles/landsurveyors/cmdxseqnc009m01s7f8thbezd',
      center: [-98.5795, 39.8283],
      zoom: 3.5
    });

    this.map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'top-right');
    this.map.addControl(new mapboxgl.ScaleControl({ maxWidth: 100, unit: 'metric' }), 'bottom-left');

    // Apply a default FOV once the style has finished loading and the transform is ready.
    this.map.on('load', () => {
      // Default to a slightly wide perspective; you can call mapController.setMapboxFOV(map, value) later.
      this.setMapboxFOV(this.map, 0.8);
    });
  }

  async initGoogleMaps(apiKey) {
    if (!window.google?.maps?.maps3d) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=beta&libraries=maps3d`;
      document.head.appendChild(script);
      await new Promise(resolve => script.onload = resolve);
    }

    if (!window.google?.maps?.maps3d) {
      console.error('Google Maps 3D library failed to load.');
      return;
    }

    // Google Photorealistic 3D Tiles / 3D Map
    this.map = new google.maps.maps3d.Map3DElement({
      center: { lat: 39.8283, lng: -98.5795, altitude: 10000000 },
      range: 10000000,
      tilt: 0
    });
    
    const container = document.getElementById('map-container');
    container.innerHTML = '';
    container.appendChild(this.map);
  }

  flyToCountry(country) {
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

  visualize(results, onMarkerClick) {
    if (!this.map || !results.layers) return;

    if (this.engine === 'google') {
      this.visualizeGoogle(results, onMarkerClick);
    } else {
      this.visualizeMapbox(results, onMarkerClick);
    }
  }

  visualizeMapbox(results, onMarkerClick) {
    // Remove existing layers and markers
    if (this.map.getLayer('query-results')) {
      this.map.removeLayer('query-results');
    }
    if (this.map.getSource('query-results')) {
      this.map.removeSource('query-results');
    }

    // Clear existing markers
    if (this.markers) {
      this.markers.forEach(marker => marker.remove());
    }
    this.markers = [];

    this.map.addSource('query-results', {
      type: 'geojson',
      data: results.layers
    });

    const firstFeature = results.layers.features[0];
    const geometryType = firstFeature?.geometry?.type;

    // Enable interaction for shapes/polygons
    if (geometryType === 'Polygon' || geometryType === 'MultiPolygon' || geometryType === 'LineString') {
      this.map.on('mouseenter', 'query-results', () => {
        this.map.getCanvas().style.cursor = 'pointer';
      });

      this.map.on('mouseleave', 'query-results', () => {
        this.map.getCanvas().style.cursor = '';
      });

      this.map.on('click', 'query-results', (e) => {
        const feature = e.features[0];
        if (!feature) return;

        // Show tooltip infobubble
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

        // 3D Perspective Birds Eye View
        this.map.flyTo({
          center: e.lngLat,
          pitch: 60,
          bearing: -20,
          zoom: this.map.getZoom() + 1.5,
          duration: 1500,
          essential: true
        });

        // Attach event to the button after popup opens
        setTimeout(() => {
          const btn = document.getElementById('polygon-insights-btn');
          if (btn) {
            btn.addEventListener('click', () => {
              const contextQuery = `Provide detailed sustainability insights and metrics specific to ${feature.properties.name || 'this region'} including local environmental data, demographic patterns, and infrastructure status.`;
              const featureIndex = results.layers.features.findIndex(f => 
                safeStringify(f.geometry.coordinates) === safeStringify(feature.geometry.coordinates)
              );
              if (onMarkerClick) {
                onMarkerClick(feature, featureIndex >= 0 ? featureIndex : 0, contextQuery);
              }
              popup.remove();
            });
          }
        }, 100);
      });
    }

    if (geometryType === 'Point') {
      // Add markers for each point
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
              if (onMarkerClick) onMarkerClick(feature, idx);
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
          feature.geometry.coordinates[0].forEach(coord => bounds.extend(coord));
        }
      });
      this.map.fitBounds(bounds, { padding: 50, duration: 1000 });
    }
  }

  visualizeGoogle(results, onMarkerClick) {
    // Google Maps 3D visualization
    // We can use Marker3DElement if available or simple overlay logic
    if (this.markers) {
      this.markers.forEach(m => m.remove ? m.remove() : null);
    }
    this.markers = [];

    results.layers.features.forEach((feature, idx) => {
      if (feature.geometry.type === 'Point') {
        const marker = new google.maps.maps3d.Marker3DElement({
          position: { lat: feature.geometry.coordinates[1], lng: feature.geometry.coordinates[0], altitude: 100 },
          altitudeMode: 'RELATIVE_TO_GROUND'
        });
        
        marker.addEventListener('gmp-click', () => {
           if (onMarkerClick) onMarkerClick(feature, idx);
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

  flyToFeature(feature) {
    if (!this.map || !feature) return;

    const geomType = feature.geometry.type;
    let center;

    if (geomType === 'Point') {
      center = feature.geometry.coordinates;
    } else if (geomType === 'Polygon') {
      // Calculate centroid
      const coords = feature.geometry.coordinates[0];
      const sum = coords.reduce((acc, coord) => {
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

  /**
   * Attach UI camera controls (pitch, bearing, zoom/FOV, auto-orbit, keyboard shortcuts)
   * to the current map engine. This is safe to call even before the map is fully ready.
   */
  attachCameraControls() {
    const panel = document.getElementById('camera-controls-panel');
    if (!panel) return;

    const pitchSlider = document.getElementById('camera-pitch-slider');
    const bearingSlider = document.getElementById('camera-bearing-slider');
    const zoomSlider = document.getElementById('camera-zoom-slider');
    const resetBtn = document.getElementById('camera-reset-btn');
    const orbitToggle = document.getElementById('camera-orbit-toggle');
    const statusText = document.getElementById('camera-status-text');
    const pitchValue = document.getElementById('camera-pitch-value');
    const bearingValue = document.getElementById('camera-bearing-value');
    const zoomValue = document.getElementById('camera-zoom-value');

    const updateStatus = () => {
      if (!statusText) return;
      let tilt = 0;
      let heading = 0;
      let zoom = 0;

      if (this.engine === 'mapbox' && this.map) {
        tilt = Math.round(this.map.getPitch());
        heading = Math.round(this.map.getBearing());
        zoom = Number(this.map.getZoom()).toFixed(1);
      } else if (this.engine === 'google' && this.map) {
        tilt = Math.round(this.map.tilt || 0);
        heading = Math.round(this.map.heading || 0);
        zoom = Number(this.map.range || 0).toFixed(0);
      }

      statusText.textContent = this.engine === 'mapbox'
        ? `Tilt: ${tilt}°, Heading: ${heading}°, Zoom: ${zoom}`
        : `Tilt: ${tilt}°, Heading: ${heading}°, Range: ${zoom}m`;

      if (pitchValue) pitchValue.textContent = `${tilt}°`;
      if (bearingValue) bearingValue.textContent = `${heading}°`;
      if (zoomValue) zoomValue.textContent = this.engine === 'mapbox' ? `${zoom}` : `${zoom}`;
    };

    const applyFromSliders = () => {
      if (!this.map) return;

      const pitch = pitchSlider ? Number(pitchSlider.value) : 0;
      const bearing = bearingSlider ? Number(bearingSlider.value) : 0;
      const zoom = zoomSlider ? Number(zoomSlider.value) : 10;

      if (this.engine === 'mapbox') {
        this.map.setPitch(pitch);
        this.map.setBearing(bearing);
        this.map.setZoom(zoom);
        // Nudge internal FOV based on zoom to simulate FOV control (wider at low zoom).
        const fovRad = zoom <= 6 ? 0.9 : zoom >= 16 ? 0.4 : 0.9 - ((zoom - 6) / 10) * 0.5;
        this.setMapboxFOV(this.map, fovRad);
      } else if (this.engine === 'google') {
        // For Google 3D, treat sliders as tilt/heading, zoom as range (altitude proxy)
        this.map.tilt = Math.max(0, Math.min(75, pitch));
        this.map.heading = bearing;
        const minRange = 2000;
        const maxRange = 2000000;
        const t = (zoomSlider.max - zoom) / (zoomSlider.max - zoomSlider.min); // higher zoom -> closer
        this.map.range = minRange + (1 - t) * (maxRange - minRange);
      }

      updateStatus();
    };

    if (pitchSlider) pitchSlider.oninput = applyFromSliders;
    if (bearingSlider) bearingSlider.oninput = applyFromSliders;
    if (zoomSlider) zoomSlider.oninput = applyFromSliders;

    if (resetBtn) {
      resetBtn.onclick = () => {
        if (!this.map) return;
        if (this.engine === 'mapbox') {
          this.map.easeTo({
            center: this.map.getCenter(),
            zoom: 10,
            pitch: 45,
            bearing: 0,
            duration: 800
          });
        } else if (this.engine === 'google') {
          this.map.tilt = 0;
          this.map.heading = 0;
          this.map.range = 1000000;
        }
        if (pitchSlider) pitchSlider.value = this.engine === 'mapbox' ? '45' : '0';
        if (bearingSlider) bearingSlider.value = '0';
        if (zoomSlider) zoomSlider.value = '10';
        updateStatus();
      };
    }

    // Auto-orbit: slowly rotate heading around current center
    let orbitInterval = null;
    const startOrbit = () => {
      if (orbitInterval || !this.map) return;
      orbitInterval = setInterval(() => {
        if (!this.map) return;
        if (this.engine === 'mapbox') {
          const current = this.map.getBearing();
          this.map.setBearing(current + 0.3);
        } else if (this.engine === 'google') {
          this.map.heading = (this.map.heading || 0) + 0.3;
        }
        updateStatus();
      }, 40);
    };
    const stopOrbit = () => {
      if (orbitInterval) {
        clearInterval(orbitInterval);
        orbitInterval = null;
      }
    };

    if (orbitToggle) {
      orbitToggle.onchange = () => {
        if (orbitToggle.checked) startOrbit();
        else stopOrbit();
      };
    }

    // Keyboard shortcuts: arrows to tilt/rotate, +/- zoom, R reset, O orbit toggle
    const keyHandler = (e) => {
      if (!this.map) return;
      const activeTag = document.activeElement && document.activeElement.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      let handled = false;
      const stepPitch = 3;
      const stepBearing = 5;
      const stepZoom = 0.5;

      if (e.key === 'ArrowUp') {
        if (pitchSlider) {
          pitchSlider.value = String(Math.min(Number(pitchSlider.max), Number(pitchSlider.value) + stepPitch));
        }
        handled = true;
      } else if (e.key === 'ArrowDown') {
        if (pitchSlider) {
          pitchSlider.value = String(Math.max(Number(pitchSlider.min), Number(pitchSlider.value) - stepPitch));
        }
        handled = true;
      } else if (e.key === 'ArrowLeft') {
        if (bearingSlider) {
          bearingSlider.value = String(Number(bearingSlider.value) - stepBearing);
        }
        handled = true;
      } else if (e.key === 'ArrowRight') {
        if (bearingSlider) {
          bearingSlider.value = String(Number(bearingSlider.value) + stepBearing);
        }
        handled = true;
      } else if (e.key === '+' || e.key === '=') {
        if (zoomSlider) {
          zoomSlider.value = String(Math.min(Number(zoomSlider.max), Number(zoomSlider.value) + stepZoom));
        }
        handled = true;
      } else if (e.key === '-' || e.key === '_') {
        if (zoomSlider) {
          zoomSlider.value = String(Math.max(Number(zoomSlider.min), Number(zoomSlider.value) - stepZoom));
        }
        handled = true;
      } else if (e.key === 'r' || e.key === 'R') {
        if (resetBtn) resetBtn.click();
        handled = true;
      } else if (e.key === 'o' || e.key === 'O') {
        if (orbitToggle) {
          orbitToggle.checked = !orbitToggle.checked;
          orbitToggle.onchange && orbitToggle.onchange();
        }
        handled = true;
      }

      if (handled) {
        e.preventDefault();
        applyFromSliders();
      }
    };

    window.addEventListener('keydown', keyHandler);

    // If map is ready now, sync sliders; otherwise, wait for load
    const syncInitial = () => {
      if (!this.map) return;
      if (this.engine === 'mapbox') {
        const p = this.map.getPitch();
        const b = this.map.getBearing();
        const z = this.map.getZoom();
        if (pitchSlider) pitchSlider.value = String(Math.round(p));
        if (bearingSlider) bearingSlider.value = String(Math.round(b));
        if (zoomSlider) zoomSlider.value = String(z.toFixed(1));
      }
      updateStatus();
    };

    if (this.engine === 'mapbox' && this.map && this.map.isStyleLoaded && this.map.isStyleLoaded()) {
      syncInitial();
    } else if (this.engine === 'mapbox' && this.map) {
      this.map.on('load', syncInitial);
    } else {
      // Google 3D: basic defaults
      if (pitchSlider) pitchSlider.value = '0';
      if (bearingSlider) bearingSlider.value = '0';
      if (zoomSlider) zoomSlider.value = '10';
      updateStatus();
    }
  }
}