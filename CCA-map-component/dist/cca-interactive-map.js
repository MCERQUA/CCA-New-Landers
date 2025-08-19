/**
 * CCA Interactive US Map Component
 * A standalone JavaScript component that provides an interactive US map
 * linking to Contractor's Choice Agency state insurance pages
 * 
 * @version 1.0.0
 * @author CCA Insurance Team
 */

(function() {
  'use strict';

  // State routes configuration - maps to CCA state pages
  const stateRoutes = {
    'AK': 'https://contractorschoiceagency.com/states/alaska-contractor-insurance',
    'AL': 'https://contractorschoiceagency.com/states/alabama-contractor-insurance',
    'AZ': 'https://contractorschoiceagency.com/states/arizona-contractor-insurance',
    'CA': 'https://contractorschoiceagency.com/states/california-contractor-insurance',
    'CO': 'https://contractorschoiceagency.com/states/colorado-contractor-insurance',
    'DE': 'https://contractorschoiceagency.com/states/delaware-contractor-insurance',
    'FL': 'https://contractorschoiceagency.com/states/florida-contractor-insurance',
    'GA': 'https://contractorschoiceagency.com/states/georgia-contractor-insurance',
    'IL': 'https://contractorschoiceagency.com/states/illinois-contractor-insurance',
    'IN': 'https://contractorschoiceagency.com/states/indiana-contractor-insurance',
    'KY': 'https://contractorschoiceagency.com/states/kentucky-contractor-insurance',
    'LA': 'https://contractorschoiceagency.com/states/louisiana-contractor-insurance',
    'MA': 'https://contractorschoiceagency.com/states/massachusetts-contractor-insurance',
    'MD': 'https://contractorschoiceagency.com/states/maryland-contractor-insurance',
    'ME': 'https://contractorschoiceagency.com/states/maine-contractor-insurance',
    'MI': 'https://contractorschoiceagency.com/states/michigan-contractor-insurance',
    'MN': 'https://contractorschoiceagency.com/states/minnesota-contractor-insurance',
    'MS': 'https://contractorschoiceagency.com/states/mississippi-contractor-insurance',
    'MT': 'https://contractorschoiceagency.com/states/montana-contractor-insurance',
    'NC': 'https://contractorschoiceagency.com/states/north-carolina-contractor-insurance',
    'ND': 'https://contractorschoiceagency.com/states/north-dakota-contractor-insurance',
    'NM': 'https://contractorschoiceagency.com/states/new-mexico-contractor-insurance',
    'NV': 'https://contractorschoiceagency.com/states/nevada-contractor-insurance',
    'NY': 'https://contractorschoiceagency.com/states/new-york-contractor-insurance',
    'OH': 'https://contractorschoiceagency.com/states/ohio-contractor-insurance',
    'PA': 'https://contractorschoiceagency.com/states/pennsylvania-contractor-insurance',
    'SC': 'https://contractorschoiceagency.com/states/south-carolina-contractor-insurance',
    'SD': 'https://contractorschoiceagency.com/states/south-dakota-contractor-insurance',
    'TN': 'https://contractorschoiceagency.com/states/tennessee-contractor-insurance',
    'TX': 'https://contractorschoiceagency.com/states/texas-contractor-insurance',
    'UT': 'https://contractorschoiceagency.com/states/utah-contractor-insurance',
    'VA': 'https://contractorschoiceagency.com/states/virginia-contractor-insurance',
    'WA': 'https://contractorschoiceagency.com/states/washington-contractor-insurance',
    'WI': 'https://contractorschoiceagency.com/states/wisconsin-contractor-insurance',
    'WV': 'https://contractorschoiceagency.com/states/west-virginia-contractor-insurance'
  };

  // State path data and names (simplified subset for demo - full data in separate file)
  const stateData = {};

  class CCAInteractiveMap {
    constructor(containerId, options = {}) {
      this.container = document.getElementById(containerId);
      if (!this.container) {
        console.error(`Container with ID "${containerId}" not found`);
        return;
      }

      // Default options
      this.options = {
        width: options.width || '100%',
        height: options.height || '600px',
        backgroundColor: options.backgroundColor || '#f0f9ff',
        availableColor: options.availableColor || '#3b82f6',
        hoverColor: options.hoverColor || '#1e40af',
        unavailableColor: options.unavailableColor || '#e2e8f0',
        showTooltip: options.showTooltip !== false,
        openInNewTab: options.openInNewTab !== false,
        onStateClick: options.onStateClick || null,
        customStyles: options.customStyles || '',
        ...options
      };

      this.hoveredState = null;
      this.mousePosition = { x: 0, y: 0 };
      this.tooltip = null;

      this.init();
    }

    async init() {
      // Load state path data
      await this.loadStateData();
      
      // Create map container
      this.createMapContainer();
      
      // Create SVG map
      this.createSVGMap();
      
      // Create tooltip if enabled
      if (this.options.showTooltip) {
        this.createTooltip();
      }

      // Add event listeners
      this.attachEventListeners();
    }

    async loadStateData() {
      try {
        // In production, this would load from the CDN
        const response = await fetch('https://contractorschoiceagency.com/assets/state-paths.json');
        const data = await response.json();
        Object.assign(stateData, data);
      } catch (error) {
        console.warn('Could not load state data from CDN, using embedded data');
        // Use embedded minimal data as fallback
        this.useEmbeddedStateData();
      }
    }

    useEmbeddedStateData() {
      // This will be populated with the full state path data
      // For now, using a simplified version
      Object.assign(stateData, window.CCAMapStateData || {});
    }

    createMapContainer() {
      this.mapWrapper = document.createElement('div');
      this.mapWrapper.className = 'cca-map-wrapper';
      this.mapWrapper.style.cssText = `
        width: ${this.options.width};
        height: ${this.options.height};
        position: relative;
        background: linear-gradient(135deg, ${this.options.backgroundColor} 0%, #dbeafe 100%);
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        overflow: hidden;
        ${this.options.customStyles}
      `;
      
      // Add loading message
      this.mapWrapper.innerHTML = `
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; color: #64748b;">
          <div style="font-size: 18px; margin-bottom: 10px;">Loading Interactive Map...</div>
          <div style="font-size: 14px;">Connecting to Contractor's Choice Agency</div>
        </div>
      `;
      
      this.container.appendChild(this.mapWrapper);
    }

    createSVGMap() {
      // Clear loading message
      this.mapWrapper.innerHTML = '';

      // Create SVG element
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '174 100 959 593');
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.style.display = 'block';

      // Add gradients and filters
      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      defs.innerHTML = `
        <linearGradient id="availableGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${this.options.availableColor}" stop-opacity="1"/>
          <stop offset="100%" stop-color="${this.options.availableColor}" stop-opacity="0.8"/>
        </linearGradient>
        <linearGradient id="hoverGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${this.options.hoverColor}" stop-opacity="1"/>
          <stop offset="100%" stop-color="${this.options.hoverColor}" stop-opacity="0.9"/>
        </linearGradient>
        <linearGradient id="unavailableGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${this.options.unavailableColor}" stop-opacity="1"/>
          <stop offset="100%" stop-color="${this.options.unavailableColor}" stop-opacity="0.8"/>
        </linearGradient>
        <filter id="stateShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="2" stdDeviation="3" flood-opacity="0.3"/>
        </filter>
      `;
      svg.appendChild(defs);

      // Create states
      Object.entries(stateData).forEach(([stateCode, data]) => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', data.path);
        path.setAttribute('data-state', stateCode);
        path.setAttribute('data-name', data.name);
        
        const hasRoute = Boolean(stateRoutes[stateCode]);
        
        // Set initial fill
        path.setAttribute('fill', hasRoute ? 'url(#availableGradient)' : 'url(#unavailableGradient)');
        path.setAttribute('stroke', hasRoute ? '#2563eb' : '#94a3b8');
        path.setAttribute('stroke-width', '1.5');
        path.setAttribute('stroke-linejoin', 'round');
        
        // Add cursor style
        path.style.cursor = hasRoute ? 'pointer' : 'default';
        path.style.transition = 'all 0.3s ease';
        
        // Add to SVG
        svg.appendChild(path);
      });

      this.svg = svg;
      this.mapWrapper.appendChild(svg);
    }

    createTooltip() {
      this.tooltip = document.createElement('div');
      this.tooltip.className = 'cca-map-tooltip';
      this.tooltip.style.cssText = `
        position: absolute;
        pointer-events: none;
        background: white;
        border: 2px solid #3b82f6;
        border-radius: 8px;
        padding: 12px 16px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        display: none;
        transform: translate(-50%, -100%);
        white-space: nowrap;
      `;
      
      this.mapWrapper.appendChild(this.tooltip);
    }

    attachEventListeners() {
      // Mouse move for tooltip positioning
      this.mapWrapper.addEventListener('mousemove', (e) => {
        const rect = this.mapWrapper.getBoundingClientRect();
        this.mousePosition = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
        
        if (this.tooltip && this.hoveredState) {
          this.tooltip.style.left = `${this.mousePosition.x}px`;
          this.tooltip.style.top = `${this.mousePosition.y - 15}px`;
        }
      });

      // Add events to each state path
      const paths = this.svg.querySelectorAll('path');
      paths.forEach(path => {
        const stateCode = path.getAttribute('data-state');
        const stateName = path.getAttribute('data-name');
        const hasRoute = Boolean(stateRoutes[stateCode]);

        if (hasRoute) {
          // Click event
          path.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleStateClick(stateCode, stateName);
          });

          // Hover events
          path.addEventListener('mouseenter', () => {
            this.handleStateHover(path, stateCode, stateName);
          });

          path.addEventListener('mouseleave', () => {
            this.handleStateLeave(path);
          });
        }
      });
    }

    handleStateClick(stateCode, stateName) {
      // Custom callback if provided
      if (this.options.onStateClick) {
        const result = this.options.onStateClick(stateCode, stateName, stateRoutes[stateCode]);
        // If callback returns false, prevent default navigation
        if (result === false) {
          return;
        }
      }

      // Navigate to state page
      const url = stateRoutes[stateCode];
      if (url) {
        if (this.options.openInNewTab) {
          window.open(url, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = url;
        }
      }
    }

    handleStateHover(path, stateCode, stateName) {
      this.hoveredState = stateCode;
      
      // Update path styling
      path.setAttribute('fill', 'url(#hoverGradient)');
      path.setAttribute('stroke', '#1e3a8a');
      path.setAttribute('stroke-width', '3');
      path.setAttribute('filter', 'url(#stateShadow)');
      path.style.transform = 'scale(1.02)';
      path.style.transformOrigin = 'center';

      // Show tooltip
      if (this.tooltip) {
        this.tooltip.innerHTML = `
          <div style="text-align: center;">
            <div style="font-weight: bold; color: #1f2937; font-size: 16px; margin-bottom: 4px;">
              ${stateName}
            </div>
            <div style="color: #3b82f6; font-size: 14px;">
              🏗️ Click for contractor insurance info
            </div>
          </div>
        `;
        this.tooltip.style.display = 'block';
      }
    }

    handleStateLeave(path) {
      const stateCode = path.getAttribute('data-state');
      const hasRoute = Boolean(stateRoutes[stateCode]);
      
      this.hoveredState = null;
      
      // Reset path styling
      path.setAttribute('fill', hasRoute ? 'url(#availableGradient)' : 'url(#unavailableGradient)');
      path.setAttribute('stroke', hasRoute ? '#2563eb' : '#94a3b8');
      path.setAttribute('stroke-width', '1.5');
      path.removeAttribute('filter');
      path.style.transform = 'scale(1)';

      // Hide tooltip
      if (this.tooltip) {
        this.tooltip.style.display = 'none';
      }
    }

    // Public methods
    updateStateStatus(stateCode, available) {
      const path = this.svg.querySelector(`[data-state="${stateCode}"]`);
      if (path) {
        if (available) {
          stateRoutes[stateCode] = `https://contractorschoiceagency.com/states/${stateCode.toLowerCase()}-contractor-insurance`;
          path.setAttribute('fill', 'url(#availableGradient)');
          path.style.cursor = 'pointer';
        } else {
          delete stateRoutes[stateCode];
          path.setAttribute('fill', 'url(#unavailableGradient)');
          path.style.cursor = 'default';
        }
      }
    }

    destroy() {
      if (this.mapWrapper && this.mapWrapper.parentNode) {
        this.mapWrapper.parentNode.removeChild(this.mapWrapper);
      }
    }
  }

  // Export to global scope
  window.CCAInteractiveMap = CCAInteractiveMap;
})();