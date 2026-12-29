# Unresolved SKU queue

Nothing in this list is filled in by a family web page. The owner verifies it from a redacted system inventory or from labels photographed with the machine powered off and unplugged. Do not collect serial numbers, MAC addresses, or IP addresses. Do not open the power supply.

| Part | Owner must verify |
|---|---|
| Case | Installed SKU and color from the case label. Whether the current case is the white tower seen historically. Desk-relative placement. The product page lists 520 × 245 × 520 mm and the quick start guide lists width 248 mm; neither is an installed measurement, and the axis order stays unverified. |
| Front fans | Actual fan SKU, current configuration, and orientation. The 5000X quick start says that family includes three 120 mm front fans. That sentence does not identify the three illuminated rings in the historical video. |
| GPU | Board partner, exact SKU, card dimensions, power connector, and mount orientation. Do not use the Founders Edition dimension block on NVIDIA's family page. |
| Motherboard | GAMING or GAMING II, revision, BIOS version, and whether that BIOS supports the installed CPU. Read the silkscreen or the box. The two ROG pages below publish different SKU strings for the GAMING name; neither is the installed board. |
| CPU | The exact Windows-reported processor name, and when it was installed. Ryzen 5 5600XT and Ryzen 5 5600X are different AMD products. The historical video does not show the CPU. |
| Memory | Module count, capacity per module, part numbers, rated speed, configured speed, slot population, RGB or not, and memory type (DDR generation). 96 GB is the owner-reported total only. |
| SSD | Manufacturer, model, interface, and mount location. Capacity 2 TB is owner-reported. |
| HDD | Manufacturer, model, interface, and mount location. Capacity 500 GB is owner-reported. |
| TP-Link card | Model, hardware version, and which slot it occupies. TP-Link manuals are per model and hardware version. |
| Lian Li cabling | Generation, connector (24-pin, 8-pin, 12VHPWR, or another), controller, and the actual route. The Strimer Plus and Strimer Plus V2 pages are different generations. Button labels on those pages are candidate model numbers, not the installed cable. |
| PSU | Brand, model, and rated wattage. |
| Cooler | Model, and whether it is air or liquid. |
| Lucas figure | Figure manufacturer, a placement photo, and whether a rights-cleared asset may be published. The Smash Bros. page is not a figure manual. |

Galaxy light and the desktop light bar stay autonomous. Their sensing mechanism is still unknown. This queue does not assign them a model.

## Pages that distinguish candidates

These are not seed links for an installed part. Each returned HTTP 200 on 2026-12-06.

- ROG STRIX B450-F GAMING II spec, a different board from the GAMING manual cited in the seed: https://rog.asus.com/us/motherboards/rog-strix/rog-strix-b450-f-gaming-ii-model/spec/
- AMD Ryzen 5 5600X, a different processor from the 5600XT page cited in the seed: https://www.amd.com/en/products/processors/desktops/ryzen/5000-series/amd-ryzen-5-5600x.html
- Corsair US memory category, a catalog index rather than a kit page: https://www.corsair.com/us/en/c/memory
- Corsair US DRAM guide, the US locale of the guide already linked from the UK seed URL: https://www.corsair.com/us/en/explorer/diy-builder/memory/dram/

## Read-only inventory to redact before sharing

```powershell
Get-CimInstance Win32_Processor | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors
Get-CimInstance Win32_BaseBoard | Select-Object Manufacturer,Product,Version
Get-CimInstance Win32_PhysicalMemory | Select-Object Manufacturer,PartNumber,Capacity,Speed,ConfiguredClockSpeed,DeviceLocator
Get-CimInstance Win32_VideoController | Select-Object Name,DriverVersion
Get-PhysicalDisk | Select-Object FriendlyName,MediaType,BusType,Size
Get-PnpDevice -Class Net | Select-Object FriendlyName,Status
```
