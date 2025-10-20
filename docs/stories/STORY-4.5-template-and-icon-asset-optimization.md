# STORY-4.5: Template and Icon Asset Optimization - Detailed Story Card

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.5
**Priority**: Medium
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 4
**Type**: Brownfield Enhancement

---

## User Story

**As a** playground user on slow networks,
**I want** fast asset loading for templates and icons,
**so that** I can browse the catalog smoothly without waiting.

---

## Business Value

- **User Experience**: Fast loading improves satisfaction and reduces bounce rate
- **Global Accessibility**: Optimized assets work well on 3G networks
- **Performance**: Reduces bandwidth costs for users and CDN usage
- **Competitive Edge**: Faster than competitors = better UX

---

## Story Context

### Existing System Integration:

- **Integrates with**: STORY-4.1 template data structure, STORY-4.2 template catalog UI, STORY-4.4 icon library
- **Technology**: SVGO optimization, WebP conversion, lazy loading, caching strategies
- **Follows pattern**: Existing build system and asset management
- **Touch points**:
  - Template preview images from STORY-4.3
  - Icon SVG files from STORY-4.4
  - Existing build system (Vite/Webpack)
  - Current static asset serving
  - Browser caching strategies

### Current System Context:

- Template preview images stored as SVG files
- Icon library contains 250+ SVG icons
- Build system handles static assets
- Template and icon catalog UI needs optimization
- Existing caching strategies can be extended

---

## Acceptance Criteria

### AC1: SVG Optimization with SVGO
- [ ] Install SVGO as dev dependency: `npm install --save-dev svgo`
- [ ] Create optimization script `scripts/optimize-svgs.js`:

```javascript
import { optimize } from 'svgo';
import fs from 'fs/promises';
import path from 'path';
import { glob } from 'glob';

const svgoConfig = {
  plugins: [
    'preset-default',
    'removeDoctype',
    'removeXMLProcInst',
    'removeComments',
    'removeMetadata',
    'removeEditorsNSData',
    'cleanupAttrs',
    'mergeStyles',
    'inlineStyles',
    'minifyStyles',
    'cleanupIDs',
    'removeUselessDefs',
    'cleanupNumericValues',
    'convertColors',
    'removeUnknownsAndDefaults',
    'removeNonInheritableGroupAttrs',
    'removeUselessStrokeAndFill',
    'cleanupEnableBackground',
    'removeHiddenElems',
    'removeEmptyText',
    'convertShapeToPath',
    'convertPathData',
    'convertTransform',
    'removeEmptyAttrs',
    'removeEmptyContainers',
    'mergePaths',
    'removeUnusedNS',
    'sortAttrs',
    'removeTitle',
    'removeDesc',
  ],
};

async function optimizeSVGs() {
  const svgFiles = await glob('public/templates/**/*.svg');

  let totalOriginalSize = 0;
  let totalOptimizedSize = 0;

  for (const file of svgFiles) {
    const originalSVG = await fs.readFile(file, 'utf-8');
    const originalSize = Buffer.byteLength(originalSVG, 'utf-8');
    totalOriginalSize += originalSize;

    const result = optimize(originalSVG, {
      path: file,
      ...svgoConfig,
    });

    const optimizedSize = Buffer.byteLength(result.data, 'utf-8');
    totalOptimizedSize += optimizedSize;

    await fs.writeFile(file, result.data);

    const savings = ((1 - optimizedSize / originalSize) * 100).toFixed(1);
    console.log(`✓ ${path.basename(file)}: ${originalSize}B → ${optimizedSize}B (${savings}% smaller)`);
  }

  const totalSavings = ((1 - totalOptimizedSize / totalOriginalSize) * 100).toFixed(1);
  console.log(`\n📊 Total optimization: ${totalOriginalSize}B → ${totalOptimizedSize}B (${totalSavings}% smaller)`);
}

optimizeSVGs().catch(console.error);
```

- [ ] Optimize all template preview SVGs
- [ ] Optimize all icon SVGs
- [ ] Target 30-50% file size reduction
- [ ] Maintain visual quality (no visible degradation)

### AC2: WebP Conversion and Fallback Strategy
- [ ] Create script `scripts/generate-webp.js`:

```javascript
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

async function convertToWebP() {
  const svgFiles = await glob('public/templates/**/*.svg');

  for (const svgFile of svgFiles) {
    const webpFile = svgFile.replace('.svg', '.webp');
    const pngFile = svgFile.replace('.svg', '.png');

    // Convert SVG to PNG first, then to WebP
    await sharp(svgFile)
      .png({ quality: 90 })
      .toFile(pngFile);

    await sharp(pngFile)
      .webp({ quality: 85 })
      .toFile(webpFile);

    // Remove intermediate PNG
    await fs.unlink(pngFile);

    const svgSize = (await fs.stat(svgFile)).size;
    const webpSize = (await fs.stat(webpFile)).size;
    const savings = ((1 - webpSize / svgSize) * 100).toFixed(1);

    console.log(`✓ ${path.basename(svgFile)}: ${svgSize}B → ${webpSize}B (${savings}% smaller)`);
  }
}

convertToWebP().catch(console.error);
```

- [ ] Convert all SVG previews to WebP format
- [ ] Generate WebP versions for icons
- [ ] Maintain PNG fallbacks for older browsers
- [ ] Target 40-60% size reduction from SVG

### AC3: Lazy Loading Implementation
- [ ] Implement lazy loading for template catalog:

```typescript
// TemplateGrid.tsx
import { useState, useEffect, useRef, useCallback } from 'react';

const LazyTemplateCard: React.FC<{ template: Template; onVisible: () => void }> = ({
  template,
  onVisible
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          onVisible();
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [onVisible]);

  const handleImageLoad = useCallback(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div ref={elementRef} className="template-card">
      <div className="template-preview">
        {isVisible && (
          <picture>
            <source
              srcSet={`/templates/${template.previewImage.replace('.svg', '.webp')}`}
              type="image/webp"
            />
            <img
              src={`/templates/${template.previewImage}`}
              alt={template.title}
              loading="lazy"
              onLoad={handleImageLoad}
              className={`template-image ${isLoaded ? 'loaded' : 'loading'}`}
            />
          </picture>
        )}
        {!isLoaded && (
          <div className="template-skeleton">
            <div className="skeleton-image" />
            <div className="skeleton-text" />
          </div>
        )}
      </div>
      {/* Rest of template card content */}
    </div>
  );
};
```

- [ ] Lazy load template preview images
- [ ] Lazy load icon browser images
- [ ] Use Intersection Observer API for efficiency
- [ ] Implement skeleton screens during loading

### AC4: Service Worker for Caching
- [ ] Create service worker `public/sw.js`:

```javascript
const CACHE_NAME = 'mermaid-playground-v1';
const STATIC_ASSETS = [
  '/',
  '/templates/index.json',
  '/icons/index.json',
  // Template and icon assets will be cached dynamically
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Cache template and icon assets
  if (url.pathname.startsWith('/templates/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.open(CACHE_NAME)
        .then((cache) => cache.match(event.request))
        .then((response) => {
          if (response) {
            return response;
          }

          // Network first for assets, then cache
          return fetch(event.request)
            .then((response) => {
              if (response.ok) {
                caches.open(CACHE_NAME)
                  .then((cache) => cache.put(event.request, response.clone()));
              }
              return response;
            });
        })
    );
  }

  // Network first for other requests
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        return response || fetch(event.request);
      })
  );
});
```

- [ ] Implement service worker for asset caching
- [ ] Cache template and icon assets on first load
- [ ] Use network-first strategy for dynamic assets
- [ ] Update service worker on asset changes

### AC5: Bundle Optimization and Code Splitting
- [ ] Update Vite config for optimization:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate vendors
          vendor: ['react', 'react-dom'],
          // Separate template system
          templates: [
            './src/components/InsertMenu/DiagramCatalog.tsx',
            './src/data/utils/templateLoader.ts'
          ],
          // Separate icon system
          icons: [
            './src/components/InsertMenu/IconBrowser.tsx',
            './src/data/utils/iconLoader.ts'
          ]
        }
      }
    },
    chunkSizeWarningLimit: 1000,
    assetsInlineLimit: 4096 // Inline small assets
  },
  optimizeDeps: {
    include: ['react', 'react-dom']
  }
});
```

- [ ] Implement code splitting for template catalog
- [ ] Separate icon browser into lazy-loaded chunk
- [ ] Optimize bundle sizes for better loading
- [ ] Inline small assets to reduce requests

### AC6: Preload Critical Assets
- [ ] Add preload links to HTML head:

```html
<!-- Preload critical template data -->
<link rel="preload" href="/data/templates/index.json" as="fetch" crossorigin="anonymous" />
<link rel="preload" href="/data/icons/index.json" as="fetch" crossorigin="anonymous" />

<!-- Preload common template previews -->
<link rel="preload" href="/templates/microservices-basic.webp" as="image" type="image/webp" />
<link rel="preload" href="/templates/ecommerce-basic.webp" as="image" type="image/webp" />

<!-- Preload common icons -->
<link rel="preload" href="/icons/database.svg" as="image" type="image/svg+xml" />
<link rel="preload" href="/icons/server.svg" as="image" type="image/svg+xml" />
```

- [ ] Preload template index data
- [ ] Preload popular template previews
- [ ] Preload common icon assets
- [ ] Use appropriate resource hints

### AC7: Performance Monitoring
- [ ] Implement performance monitoring:

```typescript
// performanceMonitor.ts
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number[]> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startTimer(name: string): void {
    performance.mark(`${name}-start`);
  }

  endTimer(name: string): number {
    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);

    const measure = performance.getEntriesByName(name, 'measure')[0];
    const duration = measure.duration;

    // Store metric
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    this.metrics.get(name)!.push(duration);

    // Clean up marks
    performance.clearMarks(`${name}-start`, `${name}-end`);

    return duration;
  }

  getAverageMetric(name: string): number {
    const values = this.metrics.get(name) || [];
    return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  }

  reportMetrics(): void {
    console.log('Performance Metrics:');
    for (const [name, values] of this.metrics.entries()) {
      const avg = this.getAverageMetric(name);
      const max = Math.max(...values);
      const min = Math.min(...values);
      console.log(`${name}: avg=${avg.toFixed(2)}ms, min=${min.toFixed(2)}ms, max=${max.toFixed(2)}ms`);
    }
  }
}
```

- [ ] Monitor template loading times
- [ ] Track icon browser performance
- [ ] Measure search response times
- [ ] Report performance metrics to console

### AC8: Progressive Enhancement
- [ ] Implement progressive enhancement:

```typescript
// TemplateCard.tsx
const TemplateCard: React.FC<{ template: Template }> = ({ template }) => {
  const [supportsWebP, setSupportsWebP] = useState(false);
  const [supportsLazyLoading, setSupportsLazyLoading] = useState(false);

  useEffect(() => {
    // Check WebP support
    const webP = new Image();
    webP.onload = () => setSupportsWebP(true);
    webP.onerror = () => setSupportsWebP(false);
    webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';

    // Check lazy loading support
    setSupportsLazyLoading('loading' in HTMLImageElement.prototype);
  }, []);

  const getSrcSet = useCallback(() => {
    const basePath = `/templates/${template.previewImage.replace('.svg', '')}`;

    if (supportsWebP) {
      return `${basePath}.webp`;
    }

    return `${basePath}.svg`;
  }, [template.previewImage, supportsWebP]);

  return (
    <div className="template-card">
      <img
        src={getSrcSet()}
        alt={template.title}
        loading={supportsLazyLoading ? 'lazy' : 'eager'}
        onError={(e) => {
          // Fallback to SVG if WebP fails
          if (supportsWebP) {
            e.currentTarget.src = `/templates/${template.previewImage}`;
          }
        }}
      />
      {/* Rest of component */}
    </div>
  );
};
```

- [ ] Detect WebP browser support
- [ ] Provide fallbacks for unsupported features
- [ ] Progressive enhancement for older browsers
- [ ] Graceful degradation for network issues

### AC9: Asset Compression and Delivery
- [ ] Configure compression headers:

```javascript
// vite.config.ts - for development server
export default defineConfig({
  server: {
    headers: {
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Encoding': 'gzip, br'
    }
  }
});
```

- [ ] Enable gzip and Brotli compression
- [ ] Set appropriate cache headers for static assets
- [ ] Use CDN-friendly caching strategies
- [ ] Optimize delivery for different connection types

### AC10: Quality Assurance
- [ ] Performance targets:
  - Template catalog initial load: < 2 seconds
  - Image lazy loading: < 100ms from viewport entry
  - Search response time: < 200ms
  - Icon browser load: < 1.5 seconds
  - Total bundle size: < 500KB (gzipped)

- [ ] Testing requirements:
  - Test on 3G network simulation
  - Test across different browsers
  - Test service worker caching
  - Test lazy loading performance

---

## Technical Notes

- **Integration Approach**: Optimize existing assets from STORY-4.3 and STORY-4.4
- **Existing Pattern Reference**: Follow current build system patterns and asset management
- **Key Constraints**: Must maintain visual quality while significantly reducing file sizes

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC9)
- [ ] Performance targets achieved (AC10)
- [ ] All assets optimized and tested
- [ ] Caching strategies implemented
- [ ] Progressive enhancement working
- [ ] Service worker deployed and tested

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: Over-optimization affecting visual quality
- **Mitigation**: Manual review of all optimized assets, fallback strategies
- **Rollback**: Previous unoptimized assets can be restored

### Compatibility Verification:

- [ ] WebP support with SVG fallbacks
- [ ] Service worker compatible with browsers
- [ ] Lazy loading works on older browsers
- [ ] Compression headers supported by hosting

---

## Validation Checklist

### Scope Validation:

- [ ] All template and icon assets optimized
- [ ] Performance targets met
- [ ] Caching strategies implemented
- [ ] Progressive enhancement working

### Clarity Check:

- [ ] Optimization requirements clearly specified
- [ ] Performance targets achievable
- [ ] Compatibility issues addressed
- [ ] Success criteria measurable

---

## Integration Verification

### IV1: Template Catalog Performance
**Verification Steps**:
- [ ] Measure template catalog load time with optimization
- [ ] Test lazy loading of template previews
- [ ] Verify search performance with optimized assets
- [ ] Test caching effectiveness
- [ ] Measure bundle size impact

**Test**: Performance testing with optimized assets

---

### IV2: Icon Browser Performance
**Verification Steps**:
- [ ] Measure icon browser load time
- [ ] Test lazy loading of icon grid
- [ ] Verify search performance with 250+ optimized icons
- [ ] Test WebP vs SVG loading times
- [ ] Measure memory usage during browsing

**Test**: Icon browser performance testing

---

### IV3: Caching Effectiveness
**Verification Steps**:
- [ ] Test service worker caching behavior
- [ ] Verify asset caching on first load
- [ ] Test cache invalidation and updates
- [ ] Measure offline functionality
- [ ] Test cache hit rates

**Test**: Caching strategy validation

---

### IV4: Network Performance
**Verification Steps**:
- [ ] Test on slow 3G network simulation
- [ ] Verify progressive enhancement
- [ ] Test asset loading with high latency
- [ ] Measure bandwidth usage
- [ ] Test fallback behaviors

**Test**: Network performance simulation

---

## Technical Implementation

### Build Scripts Structure
```
scripts/
├── optimize-svgs.js           # SVG optimization with SVGO
├── generate-webp.js           # WebP conversion
├── generate-previews.js       # Template preview generation
├── compress-assets.js         # Asset compression
└── performance-audit.js       # Performance monitoring
```

### Optimization Pipeline
1. **SVG Optimization**: SVGO reduces file sizes by 30-50%
2. **WebP Conversion**: Modern format with 40-60% size reduction
3. **Lazy Loading**: Only load visible assets
4. **Caching**: Service worker for offline access
5. **Bundle Splitting**: Separate template/icon chunks
6. **Compression**: gzip and Brotli for delivery

### Performance Monitoring
```typescript
// Asset loading performance tracker
export class AssetPerformanceMonitor {
  private metrics = new Map<string, number[]>();

  trackLoadTime(asset: string, loadTime: number): void {
    if (!this.metrics.has(asset)) {
      this.metrics.set(asset, []);
    }
    this.metrics.get(asset)!.push(loadTime);
  }

  getAverageLoadTime(asset: string): number {
    const times = this.metrics.get(asset) || [];
    return times.length > 0
      ? times.reduce((a, b) => a + b, 0) / times.length
      : 0;
  }

  generateReport(): PerformanceReport {
    return {
      templates: this.getAverageLoadTime('templates'),
      icons: this.getAverageLoadTime('icons'),
      total: this.getAverageLoadTime('all')
    };
  }
}
```

---

## Test Cases

### Test Case 1: Asset Optimization Validation
**Environment**: Build and asset testing

**Steps**:
1. Run SVG optimization script
2. Run WebP conversion script
3. Compare original vs optimized file sizes
4. Verify visual quality of optimized assets
5. Test all assets render correctly

**Expected Output**:
- 30-50% size reduction for SVGs
- 40-60% size reduction for WebP images
- No visible quality degradation
- All assets load and display correctly

---

### Test Case 2: Performance Testing
**Environment**: Network simulation and performance monitoring

**Steps**:
1. Test catalog load time on 3G network
2. Measure lazy loading performance
3. Test search response times
4. Measure bundle sizes and loading times
5. Test service worker caching effectiveness

**Expected Output**:
- Catalog loads in < 2 seconds on 3G
- Lazy loading completes in < 100ms
- Search responds in < 200ms
- Bundle size under 500KB (gzipped)
- Service worker provides effective caching

---

### Test Case 3: Browser Compatibility
**Environment**: Multiple browser testing

**Steps**:
1. Test WebP support detection
2. Test SVG fallback functionality
3. Test lazy loading on older browsers
4. Test service worker compatibility
5. Verify progressive enhancement

**Expected Output**:
- WebP works on modern browsers
- SVG fallbacks work on older browsers
- Lazy loading gracefully degrades
- Service worker works on supported browsers
- Progressive enhancement functional

---

### Test Case 4: Caching Strategy Testing
**Environment**: Service worker and caching testing

**Steps**:
1. Test initial asset caching
2. Test cache hits on subsequent loads
3. Test cache invalidation
4. Test offline functionality
5. Test cache size management

**Expected Output**:
- Assets cached on first load
- Cache hits provide instant loading
- Cache updates work correctly
- Offline functionality available
- Cache size stays within limits

---

### Test Case 5: Bundle Optimization
**Environment**: Build and bundle analysis

**Steps**:
1. Analyze bundle sizes with code splitting
2. Test lazy loading of template/icon chunks
3. Measure initial bundle load time
4. Test lazy chunk loading performance
5. Verify tree shaking effectiveness

**Expected Output**:
- Initial bundle < 300KB
- Template/icon chunks load on demand
- Code splitting reduces initial load
- Lazy chunks load quickly
- Tree shaking removes unused code

---

## Dependencies

**Blocked By**: STORY-4.3 (Template Content), STORY-4.4 (Icon Library)

**Blocks**: None (completes Epic 4)

**External Dependencies**:
- SVGO for SVG optimization
- Sharp for image processing
- WebP conversion tools
- Service Worker API

---

## Reference Documentation

- **PRD**: docs/prd.md (Performance requirements)
- **Architecture Doc**: docs/architecture.md (Asset management)
- **Epic**: docs/epics/epic-4-template-catalog.md
- **WebP Documentation**: https://developers.google.com/speed/webp
- **SVGO Documentation**: https://github.com/svg/svgo
- **Service Worker API**: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API

---

## Notes for Developers

### 1. Optimization Balance
- Prioritize perceived performance over file size
- Maintain visual quality at all costs
- Use progressive enhancement gracefully
- Test extensively across devices and networks

### 2. Caching Strategy
- Use appropriate cache headers for different assets
- Implement service worker for offline access
- Consider cache invalidation strategies
- Monitor cache hit rates and effectiveness

### 3. Performance Monitoring
- Track key metrics continuously
- Set up alerts for performance regressions
- Use real-world testing scenarios
- Monitor bundle sizes over time

### 4. Browser Compatibility
- Provide robust fallbacks for all features
- Test across major browsers and versions
- Consider mobile browser limitations
- Plan for future browser capabilities

### 5. Build Process Integration
- Integrate optimization into build pipeline
- Automate asset processing where possible
- Ensure consistent results across builds
- Document build process clearly

---

## Story Points Breakdown

- **SVG Optimization**: 0.5 points
- **WebP Conversion**: 0.5 points
- **Lazy Loading Implementation**: 0.5 points
- **Service Worker Caching**: 0.5 points
- **Bundle Optimization**: 0.5 points
- **Performance Monitoring**: 0.5 points
- **Testing and Validation**: 0.5 points
- **Total**: 3 points

---

## Implementation Notes

This story implements comprehensive asset optimization for the template catalog and icon library:

1. **Performance**: Significant file size reductions while maintaining quality
2. **User Experience**: Fast loading with progressive enhancement
3. **Accessibility**: Works well on slow networks and older browsers
4. **Efficiency**: Optimized delivery and caching strategies
5. **Monitoring**: Continuous performance tracking and improvement

The optimization ensures that users on any network connection can enjoy a fast, responsive template and icon browsing experience, making the feature accessible to a global audience.