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
  template: `<div id="map" class="map-container"></div>`,
  styleUrl: './map.component.less'
})
export class MapComponent implements AfterViewInit, OnDestroy {
  private map: L.Map | null = null;
  private readonly mapContainerId = 'map';

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    try {
      this.map = L.map(this.mapContainerId, MAP_CONFIG);
      const baseLayers = this.createBaseLayers();
      this.setupTileLayers(baseLayers);
      this.setupControls(baseLayers);
    } catch (error) {
      console.error('Ошибка инициализации карты:', error);
    }
  }

  private setupTileLayers(baseLayers: { [key: string]: L.TileLayer }): void {
    if (!this.map) return;

    // Добавляем первый слой по умолчанию
    baseLayers[TILE_LAYERS.osm.label].addTo(this.map);
  }

  private createBaseLayers(): { [key: string]: L.TileLayer } {
    return {
      [TILE_LAYERS.osm.label]: L.tileLayer(TILE_LAYERS.osm.url, TILE_LAYERS.osm.config),
      [TILE_LAYERS.esri.label]: L.tileLayer(TILE_LAYERS.esri.url, TILE_LAYERS.esri.config)
    };
  }

  private setupControls(baseLayers: { [key: string]: L.TileLayer }): void {
    if (!this.map) return;

    // Добавляем переключатель слоев
    L.control.layers(baseLayers, undefined, { position: 'topright' }).addTo(this.map);

    // Настраиваем атрибуцию
    this.map.attributionControl?.setPrefix(MAP_CONFIG.attributionPrefix);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }
}