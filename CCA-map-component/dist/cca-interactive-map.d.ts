/**
 * TypeScript definitions for CCA Interactive Map Component
 * @version 1.0.0
 */

declare namespace CCAMap {
  interface MapOptions {
    /** Width of the map container (CSS value) */
    width?: string;
    /** Height of the map container (CSS value) */
    height?: string;
    /** Background color or gradient */
    backgroundColor?: string;
    /** Color for available/active states */
    availableColor?: string;
    /** Color when hovering over a state */
    hoverColor?: string;
    /** Color for unavailable/coming soon states */
    unavailableColor?: string;
    /** Show tooltip on hover */
    showTooltip?: boolean;
    /** Open links in new tab */
    openInNewTab?: boolean;
    /** Custom click handler */
    onStateClick?: (stateCode: string, stateName: string, url: string) => void;
    /** Additional custom CSS styles */
    customStyles?: string;
    /** Custom state routes override */
    stateRoutes?: Record<string, string>;
  }

  interface StateData {
    name: string;
    path: string;
    fill?: string;
  }

  interface MousePosition {
    x: number;
    y: number;
  }
}

declare class CCAInteractiveMap {
  constructor(containerId: string, options?: CCAMap.MapOptions);
  
  /** Container element */
  container: HTMLElement | null;
  /** Map wrapper element */
  mapWrapper: HTMLDivElement | null;
  /** SVG element */
  svg: SVGElement | null;
  /** Tooltip element */
  tooltip: HTMLDivElement | null;
  /** Current options */
  options: CCAMap.MapOptions;
  /** Currently hovered state code */
  hoveredState: string | null;
  /** Mouse position for tooltip */
  mousePosition: CCAMap.MousePosition;
  
  /** Initialize the map */
  init(): Promise<void>;
  /** Load state path data */
  loadStateData(): Promise<void>;
  /** Create the map container */
  createMapContainer(): void;
  /** Create the SVG map */
  createSVGMap(): void;
  /** Create tooltip element */
  createTooltip(): void;
  /** Attach event listeners */
  attachEventListeners(): void;
  /** Handle state click */
  handleStateClick(stateCode: string, stateName: string): void;
  /** Handle state hover */
  handleStateHover(path: SVGPathElement, stateCode: string, stateName: string): void;
  /** Handle state mouse leave */
  handleStateLeave(path: SVGPathElement): void;
  /** Update state availability */
  updateStateStatus(stateCode: string, available: boolean): void;
  /** Destroy the map instance */
  destroy(): void;
}

declare global {
  interface Window {
    CCAInteractiveMap: typeof CCAInteractiveMap;
    CCAMapStateData: Record<string, CCAMap.StateData>;
    CCAMapLoader: {
      version: string;
      cdnUrl: string;
      fallbackUrl: string;
      load(
        containerId: string, 
        options?: CCAMap.MapOptions,
        callback?: (map: CCAInteractiveMap) => void,
        errorCallback?: (error: Error) => void
      ): void;
      preload(): void;
    };
    CCAMapAccessibility: (mapInstance: CCAInteractiveMap) => void;
  }
}

export default CCAInteractiveMap;
export { CCAMap };