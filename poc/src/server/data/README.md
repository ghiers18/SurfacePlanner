# ZIP data

`zipData.generated.ts` holds one string, `ZIP_DATA`, with a line per US ZIP:
`zip|place|state|lat|lon` (lat/lon to 4 dp). It is generated — do not edit it by hand.

- **Source:** GeoNames postal codes, <https://download.geonames.org/export/zip/US.zip>
  (tab-delimited UTF-8; columns used: 2 postal code, 3 place name, 5 state code, 10 latitude,
  11 longitude).
- **Downloaded:** 2026-11-27 (41,488 ZIPs).
- **License:** Creative Commons Attribution 4.0 (CC BY 4.0). Credit is required: the tool page
  shows "ZIP data © GeoNames (CC BY 4.0)" with a link to <https://www.geonames.org/>.
- Coordinates are estimated and sit near the ZIP's center; large rural ZIPs can be miles off.

## Refresh (about once a year)

Use a new, empty directory for the download.

```bash
mkdir -p .cache/geonames
curl -L -o .cache/geonames/US.zip https://download.geonames.org/export/zip/US.zip
# Windows: C:\Windows\System32\tar.exe -xf .cache/geonames/US.zip -C .cache/geonames
tar -xf .cache/geonames/US.zip -C .cache/geonames
node scripts/build-zip-data.mjs .cache/geonames/US.txt
```

`.cache/` is gitignored. Commit the regenerated `zipData.generated.ts` and update the download
date above.
