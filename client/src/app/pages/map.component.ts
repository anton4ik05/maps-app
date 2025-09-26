import { Component, OnDestroy, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';

// Общие настройки зума
const ZOOM_CONFIG = {
  minZoom: 7,
  maxZoom: 17, // Общая максимальная величина зума для всех режимов
  defaultZoom: 10
};

// Конфигурация карты вынесена в константу для удобства изменения
const MAP_CONFIG = {
  center: [55.1904, 30.2049] as L.LatLngExpression,
  zoom: ZOOM_CONFIG.defaultZoom,
  minZoom: ZOOM_CONFIG.minZoom,
  maxZoom: ZOOM_CONFIG.maxZoom,
  attributionPrefix: ''
};

// Конфигурация слоев вынесена в отдельный объект
const TILE_LAYERS = {
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    config: { maxZoom: ZOOM_CONFIG.maxZoom }, // Используем общий maxZoom
    label: 'Схема'
  },
  esri: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    config: { maxZoom: ZOOM_CONFIG.maxZoom }, // Используем общий maxZoom
    label: 'Спутник'
  }
};

@Component({
  selector: 'app-map',
  standalone: true,
  template: `
    <div class="map-stage">
      <div id="map" class="map-container"></div>
      <div class="control-panel">
        <div class="layer-toggle">
          <button
            class="toggle-btn"
            [class.active]="activeBase === 'osm'"
            (click)="selectBaseLayer('osm')"
            type="button"
          >Схема</button>
          <button
            class="toggle-btn"
            [class.active]="activeBase === 'esri'"
            (click)="selectBaseLayer('esri')"
            type="button"
          >Спутник</button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './map.component.less'
})
export class MapComponent implements AfterViewInit, OnDestroy {
  private map: L.Map | null = null;
  private readonly mapContainerId = 'map';
  private baseLayers: { [key: string]: L.TileLayer } = {};
  private currentBase: L.TileLayer | null = null;
  activeBase: 'osm' | 'esri' = 'osm';

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    try {
      this.map = L.map(this.mapContainerId, MAP_CONFIG);
      this.baseLayers = this.createBaseLayers();
      this.setupTileLayers(this.baseLayers);
      this.setupControls();
    } catch (error) {
      console.error('Ошибка инициализации карты:', error);
    }
  }

  private setupTileLayers(baseLayers: { [key: string]: L.TileLayer }): void {
    if (!this.map) return;

    // Добавляем первый слой по умолчанию
    this.currentBase = baseLayers[TILE_LAYERS.osm.label].addTo(this.map);
    this.activeBase = 'osm';
  }

  private createBaseLayers(): { [key: string]: L.TileLayer } {
    return {
      [TILE_LAYERS.osm.label]: L.tileLayer(TILE_LAYERS.osm.url, TILE_LAYERS.osm.config),
      [TILE_LAYERS.esri.label]: L.tileLayer(TILE_LAYERS.esri.url, TILE_LAYERS.esri.config)
    };
  }

  private setupControls(): void {
    if (!this.map) return;
    // Настраиваем атрибуцию
    this.map.attributionControl?.setPrefix(MAP_CONFIG.attributionPrefix);
  }

  selectBaseLayer(key: 'osm' | 'esri'): void {
    if (!this.map) return;
    const label = key === 'osm' ? TILE_LAYERS.osm.label : TILE_LAYERS.esri.label;
    const nextLayer = this.baseLayers[label];
    if (!nextLayer) return;

    if (this.currentBase) {
      this.map.removeLayer(this.currentBase);
    }
    nextLayer.addTo(this.map);
    this.currentBase = nextLayer;
    this.activeBase = key;
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }
}