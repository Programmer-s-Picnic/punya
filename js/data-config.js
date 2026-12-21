/* Change source locations here only. No passwords, tokens or database credentials. */
window.PUNYA_DATA_CONFIG = Object.freeze({
  masterBase: 'https://cserver.learnwithchampak.live/punya/master/',
  transactionBase: 'https://cserver.learnwithchampak.live/punya/api/',
  includesBase: 'includes/',
  masterFiles: Object.freeze({
    site: 'site.json',
    tours: 'tours.json',
    services: 'services.json',
    'booking-options': 'booking-options.json',
    gallery: 'gallery.json',
    stories: 'stories.json',
    places: 'places.json',
    'ghats-zones': 'ghats-zones.json',
    'reference-chain': 'reference-chain.geojson'
  }),
  transactionEndpoints: Object.freeze({
    health: 'health.php',
    createEnquiry: 'enquiries.php'
  })
});
