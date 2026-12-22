import { useEffect, useRef, useState } from 'react';
import Globe from 'globe.gl';
import * as THREE from 'three';
import {
  FEATURED_COUNTRIES,
  FILTER_OPTIONS,
  GLOBE_FEATURES,
  matchesFilter,
  type GlobePolygonFeature,
} from '../data/worldData';
import type { CountryRecord, FilterMode } from '../types/country';

interface EarthGlobeProps {
  selectedCountry: CountryRecord | null;
  activeFilter: FilterMode;
  autoRotate: boolean;
  onSelectCountry: (country: CountryRecord) => void;
  onUserInteract?: () => void;
}

function createOceanTexture(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Deep cosmic sapphire ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0b1e3b');
  grad.addColorStop(0.25, '#07142b');
  grad.addColorStop(0.5, '#061226');
  grad.addColorStop(0.75, '#07142b');
  grad.addColorStop(1, '#0b1e3b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle radial glow spots to add oceanic depth
  const spots = [
    [512, 480, 380, 'rgba(14, 165, 233, 0.06)'],
    [1420, 560, 420, 'rgba(56, 189, 248, 0.05)'],
    [1024, 300, 300, 'rgba(99, 102, 241, 0.05)'],
  ] as const;
  for (const [x, y, r, color] of spots) {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Delicate cartographic graticule (lat/lng grid lines)
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.065)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 12; i++) {
    const y = (canvas.height / 12) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const x = (canvas.width / 24) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Equator subtle accent
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();

  return canvas.toDataURL('image/png');
}

export function EarthGlobe({
  selectedCountry,
  activeFilter,
  autoRotate,
  onSelectCountry,
  onUserInteract,
}: EarthGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const selectedRef = useRef<CountryRecord | null>(selectedCountry);
  const filterRef = useRef<FilterMode>(activeFilter);
  const onSelectRef = useRef(onSelectCountry);
  const onInteractRef = useRef(onUserInteract);

  selectedRef.current = selectedCountry;
  filterRef.current = activeFilter;
  onSelectRef.current = onSelectCountry;
  onInteractRef.current = onUserInteract;

  // Initialize globe once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const oceanUrl = createOceanTexture();
    const globe = new Globe(el, { animateIn: true })
      .backgroundColor('rgba(0,0,0,0)')
      .globeImageUrl(oceanUrl)
      .showAtmosphere(true)
      .atmosphereColor('#38bdf8')
      .atmosphereAltitude(0.18)
      .polygonsData(GLOBE_FEATURES)
      .polygonsTransitionDuration(320)
      .polygonSideColor(() => 'rgba(15, 23, 42, 0.55)')
      .polygonLabel((d: object) => {
        const feat = d as GlobePolygonFeature;
        const c = feat.properties.country;
        const badge = c.isFeatured
          ? '<span style="display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;background:rgba(16,185,129,0.22);color:#6ee7b7;font-size:10px;font-weight:600;">Подробный гид</span>'
          : '';
        return `
          <div style="background:rgba(7,14,30,0.92);backdrop-filter:blur(10px);border:1px solid rgba(148,163,184,0.25);padding:8px 12px;border-radius:12px;color:#f1f5f9;font-family:Inter,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,0.45);">
            <div style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:13px;">
              <span style="font-size:16px;">${c.flag}</span>
              <span>${c.nameRu}</span>
              ${badge}
            </div>
            <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${c.regionRu} · ${c.capitalRu}</div>
          </div>
        `;
      })
      .onPolygonHover((hoverD: object | null) => {
        const feat = hoverD as GlobePolygonFeature | null;
        setHoveredId(feat ? feat.properties.country.id : null);
        el.style.cursor = feat ? 'pointer' : 'grab';
      })
      .onPolygonClick((clickedD: object) => {
        const feat = clickedD as GlobePolygonFeature;
        if (feat?.properties?.country) {
          onSelectRef.current(feat.properties.country);
        }
      })
      // Glowing pins for featured countries so mobile users can tap them easily too
      .pointsData(FEATURED_COUNTRIES)
      .pointLat((d: object) => (d as CountryRecord).lat)
      .pointLng((d: object) => (d as CountryRecord).lng)
      .pointColor((d: object) => (d as CountryRecord).details?.accentColor || '#34d399')
      .pointAltitude(0.032)
      .pointRadius(0.45)
      .pointsMerge(false)
      .onPointClick((d: object) => {
        onSelectRef.current(d as CountryRecord);
      })
      .ringLat((d: object) => (d as CountryRecord).lat)
      .ringLng((d: object) => (d as CountryRecord).lng)
      .ringColor(() => (t: number) => `rgba(56, 189, 248, ${Math.max(0, 1 - t)})`)
      .ringMaxRadius(4.2)
      .ringPropagationSpeed(1.6)
      .ringRepeatPeriod(1500);

    // Subtle procedural starfield in the Three.js scene
    const scene = globe.scene();
    const starGeo = new THREE.BufferGeometry();
    const starCount = 1100;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 420 + Math.random() * 500;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xcbe8ff,
      size: 1.45,
      transparent: true,
      opacity: 0.65,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Tune globe material for sleek depth
    const mat = globe.globeMaterial() as THREE.MeshPhongMaterial;
    if (mat) {
      mat.shininess = 18;
      mat.specular = new THREE.Color('#1e3a5f');
    }

    // Configure OrbitControls
    const controls = globe.controls();
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.85;
    controls.minDistance = 155;
    controls.maxDistance = 520;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;

    const stopRotateOnDrag = () => {
      onInteractRef.current?.();
    };
    controls.addEventListener('start', stopRotateOnDrag);

    // Set nice initial camera view (Eurasia / Europe / Asia centered)
    const isMobile = window.innerWidth < 768;
    globe.pointOfView({ lat: 36, lng: 50, altitude: isMobile ? 2.55 : 2.15 }, 0);

    globeRef.current = globe;

    const handleResize = () => {
      if (!containerRef.current || !globeRef.current) return;
      globeRef.current.width(containerRef.current.clientWidth);
      globeRef.current.height(containerRef.current.clientHeight);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', stopRotateOnDrag);
      scene.remove(stars);
      starGeo.dispose();
      starMat.dispose();
      globe._destructor?.();
      globeRef.current = null;
    };
  }, []);

  // Update autoRotate state
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    const controls = globe.controls();
    controls.autoRotate = autoRotate && !selectedCountry;
  }, [autoRotate, selectedCountry]);

  // Update polygon colors, altitudes, and rings whenever filter, hover, or selection changes
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;

    const filterMeta = FILTER_OPTIONS.find((f) => f.id === activeFilter) || FILTER_OPTIONS[0];

    globe
      .polygonCapColor((d: object) => {
        const c = (d as GlobePolygonFeature).properties.country;
        const isSelected = selectedCountry?.id === c.id;
        const isHovered = hoveredId === c.id;
        const isMatch = matchesFilter(c, activeFilter);

        if (isSelected) return 'rgba(56, 189, 248, 0.92)';
        if (isHovered) {
          return c.isFeatured ? 'rgba(52, 211, 153, 0.88)' : 'rgba(125, 211, 252, 0.78)';
        }

        if (activeFilter !== 'all') {
          return isMatch ? filterMeta.polygonHighlight : 'rgba(15, 23, 42, 0.42)';
        }

        if (c.isFeatured) return 'rgba(16, 185, 129, 0.52)';
        return 'rgba(30, 58, 95, 0.78)';
      })
      .polygonStrokeColor((d: object) => {
        const c = (d as GlobePolygonFeature).properties.country;
        if (selectedCountry?.id === c.id) return '#e0f2fe';
        if (hoveredId === c.id) return '#7dd3fc';
        if (activeFilter !== 'all' && matchesFilter(c, activeFilter)) return 'rgba(224, 242, 254, 0.65)';
        if (c.isFeatured) return 'rgba(110, 231, 183, 0.7)';
        return 'rgba(148, 163, 184, 0.24)';
      })
      .polygonAltitude((d: object) => {
        const c = (d as GlobePolygonFeature).properties.country;
        if (selectedCountry?.id === c.id) return 0.036;
        if (hoveredId === c.id) return 0.022;
        if (activeFilter !== 'all') {
          return matchesFilter(c, activeFilter) ? 0.018 : 0.004;
        }
        return c.isFeatured ? 0.014 : 0.007;
      })
      .ringsData(selectedCountry ? [selectedCountry] : FEATURED_COUNTRIES);
  }, [activeFilter, hoveredId, selectedCountry]);

  // Fly camera smoothly to selected country
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !selectedCountry) return;

    const isMobile = window.innerWidth < 768;
    // Offset slightly on mobile so the country sits nicely in the top visible area above bottom sheet
    const targetLat = isMobile ? Math.max(-75, selectedCountry.lat - 12) : selectedCountry.lat;
    const targetLng = isMobile ? selectedCountry.lng : selectedCountry.lng + 12;
    const altitude = isMobile ? 2.05 : 1.72;

    globe.pointOfView({ lat: targetLat, lng: targetLng, altitude }, 950);
  }, [selectedCountry]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 h-full w-full select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, #0a1935 0%, #050c1d 52%, #02050e 100%)',
      }}
    />
  );
}
