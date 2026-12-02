// Génère public/data/carte.json (données de la carte, chargées à la demande).
const fs = require('fs');
const q = JSON.parse(fs.readFileSync('docs/research/quartiers.json', 'utf8'));
const g = JSON.parse(fs.readFileSync('docs/research/arrondissements.geojson', 'utf8'));
const r5 = (n) => Math.round(n * 1e5) / 1e5;
const qs = (list) => list.filter((x) => x.lat != null && x.lon != null).map((x) => [x.nom, r5(x.lat), r5(x.lon)]);
const out = {
  bangui: {
    centre: q.bangui.centre,
    population: q.bangui.population_2021 ?? null,
    arrondissements: q.bangui.arrondissements.map((a) => ({
      numero: a.numero,
      centre: a.centre,
      population: a.population ?? null,
      superficie: g.features.find((f) => f.properties.numero === a.numero)?.properties.superficie_km2_calculee ?? null,
      quartiers: qs(a.quartiers),
      sansCoord: a.quartiers.filter((x) => x.lat == null).map((x) => x.nom),
    })),
  },
  bimbo: { centre: q.bimbo.centre, population: q.bimbo.population ?? 348802, quartiers: qs(q.bimbo.quartiers) },
  poi: q.poi.filter((p) => p.lat != null).map((p) => ({ n: p.nom, t: p.type, c: p.commune, a: p.arrondissement ?? null, lat: r5(p.lat), lon: r5(p.lon) })),
  geo: {
    type: 'FeatureCollection',
    features: g.features.map((f) => ({
      type: 'Feature',
      properties: { numero: f.properties.numero, commune: f.properties.commune, nom: f.properties.nom },
      geometry: { type: f.geometry.type, coordinates: JSON.parse(JSON.stringify(f.geometry.coordinates, (k, v) => (typeof v === 'number' ? r5(v) : v))) },
    })),
  },
  sources: 'Quartiers : OpenStreetMap, Wikipédia. Limites : geoBoundaries CAF ADM3 (ACTED / OCHA RCA, 2018), CC BY 3.0 IGO.',
};
fs.writeFileSync('public/data/carte.json', JSON.stringify(out));
const total = out.bangui.arrondissements.reduce((s, a) => s + a.quartiers.length, 0);
console.log('quartiers bangui', total, 'bimbo', out.bimbo.quartiers.length, 'poi', out.poi.length, 'size', fs.statSync('public/data/carte.json').size);
