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

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function createOceanTexture(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Rich luminous deep-ocean gradient so the sphere clearly pops against space
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#163561');
  grad.addColorStop(0.22, '#0d254a');
  grad.addColorStop(0.5, '#0a1f40');
  grad.addColorStop(0.78, '#0d254a');
  grad.addColorStop(1, '#163561');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle oceanic bathymetry glow
  const spots = [
    [512, 460, 420, 'rgba(56, 189, 248, 0.11)'],
    [1420, 540, 460, 'rgba(14, 165, 233, 0.09)'],
    [1024, 320, 360, 'rgba(99, 102, 241, 0.08)'],
  ] as const;
  for (const [x, y, r, color] of spots) {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Crisp cartographic graticule lines
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.11)';
  ctx.lineWidth = 1.2;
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

  // Subtle equator accent
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 1.8;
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
  const [webglError, setWebglError] = useState<string | null>(null);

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

    if (!isWebGLAvailable()) {
      setWebglError('В этом браузере отключён WebGL. Включите аппаратное ускорение или выберите страну через поиск и панель ниже.');
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let globe: any = null;
    let stars: THREE.Points | null = null;
    let starGeo: THREE.BufferGeometry | null = null;
    let starMat: THREE.PointsMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let stopRotateOnDrag: (() => void) | null = null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let controls: any = null;

    const handleResize = () => {
      if (!containerRef.current || !globeRef.current) return;
      const w = containerRef.current.clientWidth || window.innerWidth;
      const h = containerRef.current.clientHeight || window.innerHeight;
      globeRef.current.width(w);
      globeRef.current.height(h);
    };

    try {
      const oceanUrl = createOceanTexture();
      const initW = el.clientWidth || window.innerWidth;
      const initH = el.clientHeight || window.innerHeight;

      globe = new Globe(el, { animateIn: false })
        .width(initW)
        .height(initH)
        .backgroundColor('rgba(0,0,0,0)')
        .globeImageUrl(oceanUrl)
        .showAtmosphere(true)
        .atmosphereColor('#38bdf8')
        .atmosphereAltitude(0.22)
        .polygonsData(GLOBE_FEATURES)
        .polygonsTransitionDuration(280)
        .polygonSideColor(() => 'rgba(15, 23, 42, 0.7)')
        .polygonLabel((d: object) => {
          const feat = d as GlobePolygonFeature;
          const c = feat.properties.country;
          const badge = c.isFeatured
            ? '<span style="display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;background:rgba(16,185,129,0.22);color:#6ee7b7;font-size:10px;font-weight:600;">Подробный гид</span>'
            : '';
          return `
            <div style="background:rgba(7,14,30,0.92);backdrop-filter:blur(10px);border:1px solid rgba(148,163,184,0.28);padding:8px 12px;border-radius:12px;color:#f1f5f9;font-family:Inter,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,0.45);">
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
        .pointsData(FEATURED_COUNTRIES)
        .pointLat((d: object) => (d as CountryRecord).lat)
        .pointLng((d: object) => (d as CountryRecord).lng)
        .pointColor((d: object) => (d as CountryRecord).details?.accentColor || '#34d399')
        .pointAltitude(0.038)
        .pointRadius(0.55)
        .pointsMerge(false)
        .onPointClick((d: object) => {
          onSelectRef.current(d as CountryRecord);
        })
        .ringLat((d: object) => (d as CountryRecord).lat)
        .ringLng((d: object) => (d as CountryRecord).lng)
        .ringColor(() => (t: number) => `rgba(56, 189, 248, ${Math.max(0, 1 - t)})`)
        .ringMaxRadius(4.6)
        .ringPropagationSpeed(1.6)
        .ringRepeatPeriod(1500);

      // Subtle procedural starfield in the Three.js scene
      const scene = globe.scene();
      starGeo = new THREE.BufferGeometry();
      const starCount = 1000;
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
      starMat = new THREE.PointsMaterial({
        color: 0xcbe8ff,
        size: 1.5,
        transparent: true,
        opacity: 0.7,
      });
      stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);

      // Tune globe material for crisp 3D lighting
      const mat = globe.globeMaterial() as THREE.MeshPhongMaterial;
      if (mat) {
        mat.shininess = 22;
        mat.specular = new THREE.Color('#38bdf8');
      }

      // Configure OrbitControls for smooth desktop & mobile touch interaction
      controls = globe.controls();
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.rotateSpeed = 0.65;
      controls.zoomSpeed = 0.85;
      controls.minDistance = 155;
      controls.maxDistance = 520;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.45;

      stopRotateOnDrag = () => {
        onInteractRef.current?.();
      };
      controls.addEventListener('start', stopRotateOnDrag);

      // Initial camera view (Eurasia / Europe / Asia centered)
      const isMobile = window.innerWidth < 768;
      globe.pointOfView({ lat: 34, lng: 45, altitude: isMobile ? 2.65 : 2.15 }, 0);

      globeRef.current = globe;

      window.addEventListener('resize', handleResize);
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(el);
      }
    } catch (err) {
      console.error('EarthGlobe init error:', err);
      setWebglError('Не удалось инициализировать 3D-глобус WebGL. Вы можете выбрать любую страну через поиск или панель внизу.');
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      if (controls && stopRotateOnDrag) {
        controls.removeEventListener('start', stopRotateOnDrag);
      }
      if (globe) {
        if (stars) globe.scene().remove(stars);
        starGeo?.dispose();
        starMat?.dispose();
        globe._destructor?.();
      }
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

        if (isSelected) return 'rgba(56, 189, 248, 0.95)';
        if (isHovered) {
          return c.isFeatured ? 'rgba(52, 211, 153, 0.92)' : 'rgba(125, 211, 252, 0.85)';
        }

        if (activeFilter !== 'all') {
          return isMatch ? filterMeta.polygonHighlight : 'rgba(15, 23, 42, 0.45)';
        }

        if (c.isFeatured) return 'rgba(16, 185, 129, 0.78)';
        return 'rgba(45, 95, 148, 0.88)';
      })
      .polygonStrokeColor((d: object) => {
        const c = (d as GlobePolygonFeature).properties.country;
        if (selectedCountry?.id === c.id) return '#f0f9ff';
        if (hoveredId === c.id) return '#bae6fd';
        if (activeFilter !== 'all' && matchesFilter(c, activeFilter)) return 'rgba(224, 242, 254, 0.75)';
        if (c.isFeatured) return 'rgba(167, 243, 208, 0.9)';
        return 'rgba(186, 230, 253, 0.32)';
      })
      .polygonAltitude((d: object) => {
        const c = (d as GlobePolygonFeature).properties.country;
        if (selectedCountry?.id === c.id) return 0.04;
        if (hoveredId === c.id) return 0.024;
        if (activeFilter !== 'all') {
          return matchesFilter(c, activeFilter) ? 0.02 : 0.004;
        }
        return c.isFeatured ? 0.016 : 0.008;
      })
      .ringsData(selectedCountry ? [selectedCountry] : FEATURED_COUNTRIES);
  }, [activeFilter, hoveredId, selectedCountry]);

  // Fly camera smoothly to selected country
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !selectedCountry) return;

    const isMobile = window.innerWidth < 768;
    const targetLat = isMobile ? Math.max(-75, selectedCountry.lat - 12) : selectedCountry.lat;
    const targetLng = isMobile ? selectedCountry.lng : selectedCountry.lng + 12;
    const altitude = isMobile ? 2.1 : 1.75;

    globe.pointOfView({ lat: targetLat, lng: targetLng, altitude }, 950);
  }, [selectedCountry]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 h-screen w-screen select-none touch-none"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, #0a1935 0%, #050c1d 52%, #02050e 100%)',
      }}
    >
      {webglError && (
        <div className="flex h-full w-full items-center justify-center p-6">
          <div className="max-w-md rounded-3xl border border-white/15 bg-slate-950/90 p-6 text-center backdrop-blur-xl">
            <div className="text-3xl">🌍</div>
            <h2 className="mt-3 text-lg font-bold text-white">3D-глобус временно недоступен</h2>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
