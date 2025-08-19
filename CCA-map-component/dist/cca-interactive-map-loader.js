/**
 * CCA Interactive Map Loader
 * Smart loader with error handling and fallback support
 * 
 * @version 1.0.0
 */

(function() {
  'use strict';

  window.CCAMapLoader = {
    version: '1.0.0',
    cdnUrl: 'https://contractorschoiceagency.com/assets/',
    fallbackUrl: 'https://cdn.jsdelivr.net/gh/contractorschoiceagency/cca-map-component@latest/dist/',
    
    /**
     * Load the map component with automatic fallback
     * @param {string} containerId - ID of container element
     * @param {Object} options - Map options
     * @param {Function} callback - Success callback
     * @param {Function} errorCallback - Error callback
     */
    load: function(containerId, options, callback, errorCallback) {
      options = options || {};
      callback = callback || function() {};
      errorCallback = errorCallback || function(err) { console.error('CCA Map Load Error:', err); };
      
      // Check if already loaded
      if (window.CCAInteractiveMap) {
        this.initializeMap(containerId, options, callback, errorCallback);
        return;
      }
      
      // Try loading from primary CDN
      this.loadScript(this.cdnUrl + 'cca-interactive-map-combined.min.js', 
        () => {
          this.initializeMap(containerId, options, callback, errorCallback);
        },
        () => {
          console.warn('Primary CDN failed, trying fallback...');
          // Try fallback CDN
          this.loadScript(this.fallbackUrl + 'cca-interactive-map-combined.js',
            () => {
              this.initializeMap(containerId, options, callback, errorCallback);
            },
            () => {
              errorCallback(new Error('Failed to load CCA Map from all sources'));
            }
          );
        }
      );
      
      // Load CSS (non-blocking)
      this.loadCSS(this.cdnUrl + 'cca-interactive-map.min.css');
    },
    
    /**
     * Initialize the map once script is loaded
     */
    initializeMap: function(containerId, options, callback, errorCallback) {
      try {
        // Wait for DOM if needed
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => {
            this.createMap(containerId, options, callback, errorCallback);
          });
        } else {
          this.createMap(containerId, options, callback, errorCallback);
        }
      } catch (error) {
        errorCallback(error);
      }
    },
    
    /**
     * Create the map instance
     */
    createMap: function(containerId, options, callback, errorCallback) {
      try {
        const container = document.getElementById(containerId);
        if (!container) {
          throw new Error(`Container with ID "${containerId}" not found`);
        }
        
        const map = new window.CCAInteractiveMap(containerId, options);
        callback(map);
      } catch (error) {
        errorCallback(error);
      }
    },
    
    /**
     * Load a JavaScript file
     */
    loadScript: function(url, onSuccess, onError) {
      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.onload = onSuccess;
      script.onerror = onError;
      
      // Add timeout
      const timeout = setTimeout(() => {
        script.onerror = null;
        onError(new Error('Script load timeout'));
      }, 30000); // 30 second timeout
      
      script.onload = () => {
        clearTimeout(timeout);
        onSuccess();
      };
      
      document.head.appendChild(script);
    },
    
    /**
     * Load CSS file (non-blocking)
     */
    loadCSS: function(url) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      document.head.appendChild(link);
    },
    
    /**
     * Preload map resources
     */
    preload: function() {
      // Preconnect to CDN
      const preconnect = document.createElement('link');
      preconnect.rel = 'preconnect';
      preconnect.href = 'https://contractorschoiceagency.com';
      document.head.appendChild(preconnect);
      
      // Prefetch the script
      const prefetch = document.createElement('link');
      prefetch.rel = 'prefetch';
      prefetch.href = this.cdnUrl + 'cca-interactive-map-combined.min.js';
      document.head.appendChild(prefetch);
    }
  };
  
  // Auto-preload on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      window.CCAMapLoader.preload();
    });
  } else {
    window.CCAMapLoader.preload();
  }
})();