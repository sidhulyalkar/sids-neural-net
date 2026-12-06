# Manufacturer-family references

Retrieved 2026-12-06 with `curl -L` and a desktop Chrome user agent. A row below is a page that returned HTTP 200 on that fetch. PDF rows also began with `%PDF` and were served as `application/pdf`. None of these documents prove which variant is installed. Catalog `linkChecked` stays false; this file is the fetch note.

Publishers are the organizations that host the page: Corsair, NVIDIA, ASUSTeK (ROG), AMD, TP-Link, Lian Li, and the official Super Smash Bros. site.

## Owner statements

Sid reports a Corsair iCUE 5000X case, an NVIDIA GeForce RTX 3070 Ti, Lian Li RGB power cables, an ASUS ROG Strix B450-F motherboard, 96 GB of Corsair Vengeance memory, a 2 TB SSD, a 500 GB HDD, a TP-Link Wi-Fi/Bluetooth PCIe card, and an AMD Ryzen 5600XT. Lucas, his Super Smash Bros. main, is inside the case. He did not report a PSU, a cooler, a fan model, a memory kit, or drive brands.

## Historical video

The historical footage is an exterior view. It can support a white tower, a dark front, three stacked illuminated rings, and faint internal lighting. It cannot identify Lucas, the RAM, the CPU, the storage, the GPU partner, or the motherboard. Those limits stay in force. The private source filename is not repeated here.

## What each part does

**Case.** The case is the chassis. It holds the motherboard, power supply, drives, and cooling, and its panels decide what is visible. It does not compute. Corsair's iCUE 5000X RGB page for the white family (the URL already in the seed) lists case height 520, length 520, and width 245. The quick start PDF lists length 520 mm, width 248 mm, and height 520 mm, and it lists a maximum GPU length of 380 mm where the product page lists 420 mm. Both documents are family references. Neither measurement was taken on the installed case, and the seed does not treat either width as installed. The quick start also says that family includes three 120 mm front fans. That does not identify the rings in the historical video.

**GPU.** A graphics processor draws the display and runs parallel work. NVIDIA's 3070 Ti / 3070 family page describes the GeForce RTX 3070 Ti name. The same page says: "The above specifications represent this GPU as incorporated into NVIDIA's reference graphics card design. Clock specifications apply while gaming with medium to full GPU utilization. Graphics card specifications may vary by add-in-card manufacturer. Please refer to the add-in-card manufacturers' website for actual shipping specifications." The page has a Founders Edition dimension and power block. Those figures are omitted here so they are not copied as the installed card. The NVIDIA PDF titled "GeForce RTX 3070 Ti User Guide" was downloaded (27 pages). Its extracted text is regulatory material (EMC and RoHS declarations), not a board-partner manual and not a dimension sheet. No partner manual is linked.

**Motherboard.** The motherboard connects the CPU, memory, storage, expansion cards, and ports, and it holds the firmware those parts boot with. "B450-F" is a family. The seed links the ROG STRIX B450-F GAMING spec page, its manual index, and the English user manual PDF. The fetched manual is E14401, First Edition, June 2018, copyright ASUSTeK Computer Inc., titled ROG STRIX B450-F GAMING. A text search of that PDF did not find "GAMING II". The spec page's CPU line, as retrieved, names 3rd, 2nd, and 1st generation Ryzen processors and tells the reader to check the ASUS CPU support list. Its memory line lists four DDR4 DIMM sockets and a maximum of 128 GB. Its form-factor line lists 12 inch x 9.6 inch (30.5 cm x 24.4 cm), ATX. Those are family figures for the GAMING page, not a measurement of the installed board and not proof that the installed BIOS runs a Ryzen 5000 processor. Both the manual index and the spec HTML contain the strings `90MB0YS0-MVAAY0` and `90MB0YS0-M0AAY0`. Neither string is the installed SKU. The manual index HTML included an empty server-rendered manual list (`Manual:[]`); the PDF was fetched from ASUS's `dlcdnets.asus.com` host directly. ROG STRIX B450-F GAMING II is a different board and is listed only in the unresolved queue.

**CPU.** The processor executes software. AMD's product page for the name "AMD Ryzen 5 5600XT" lists 6 cores, 12 threads, SMT, socket AM4, Zen 3, launch date 10/31/2024, DDR4 memory, and a discrete graphics card as required. The supporting-chipset line on that page includes B450. That is AMD's family list, not a BIOS test of the installed board. The boxed and tray product ids on the page are family ids, not an installed SKU, and they are not copied into `exactSku`. Ryzen 5 5600X is a different processor. No AMD PDF that names the 5600XT was verified, so none is linked. The Windows-reported name remains owner-reported.

**Memory.** DRAM holds the data the CPU is using. "Corsair Vengeance" is a family, and 96 GB is the owner-reported total. Corsair's DRAM guide (the UK URL in the seed, and the US locale recorded in the queue) explains how to seat a module and points at the motherboard manual for slots and XMP. It is not a kit manual. No 96 GB kit page is linked. RGB is not assumed. DDR4 is what the GAMING spec page and the 5600XT page each list for their own products. The installed board and CPU are unverified, so the installed memory type stays on the queue.

**Storage.** An SSD stores data in flash. An HDD stores data on magnetic platters. The owner reported a 2 TB SSD and a 500 GB HDD and did not name a brand, a model, or an interface. No manufacturer page is linked. Inventing a SATA or NVMe manual would pretend the interface is known.

**TP-Link card.** A PCIe network card adds wireless or wired networking on a motherboard slot. The owner reported a TP-Link Wi-Fi/Bluetooth card and not a model. TP-Link's download center says to select the model number. Its PCIe adapter list is a catalog of many models, not a manual for this card. The linked FAQ explains how to find a model number on a label. No model user guide is linked.

**Lian Li cabling.** Strimer cables are illuminated power extensions. The conductors carry power from the power supply's cables to a component; the lighting is a separate circuit. The seed links two different generations: the page titled "Strimer Plus Series" (`strimer-2-24pin`) and the page titled "Strimer Plus V2". The Plus page's download button is labeled MANUAL. The V2 page's download buttons are labeled PW24-PV2, PW12-PV2, PW8-PV2, PW16-12PV2, Controller, PW16-8P, PW16-12P, and PW168-8P. Those labels are candidate model numbers. The buttons' hrefs are Google Drive links. Those Drive URLs were not fetched and are not cited. No generation, connector, or controller is selected as installed. Lighting control is not the same thing as the power conductors, and this record does not propose mixing modular power-supply cables.

**Lucas.** Lucas is the fighter on the official Super Smash Bros. page for fighter 37. The fetched page sets `data-page="lucas"` and `data-series="mother"`. The visible name is an SVG, not a text node. The page identifies the character. It is not a manual for the physical figurine, and no figurine manufacturer is known, so no figure manual is linked. The figure is a personal object in the case, not a computer component.

**PSU, cooler, and the unnamed drives.** No brand or model was reported, so no manual is linked.

Galaxy light and the desktop light bar are not given manufacturer pages here. They stay autonomous devices. A shared sound in the room is not a command sent to them.

## Fetch log

| Document | Publisher | HTTP | Kind |
|---|---|---|---|
| https://www.corsair.com/ww/en/p/pc-cases/cc-9011213-ww/icue-5000x-rgb-tempered-glass-mid-tower-atx-pc-smart-case-white-cc-9011213-ww | Corsair | 200, HTML | White 5000X RGB family product page. Not proof of the installed SKU or color. |
| https://assets.corsair.com/image/upload/corsairmedia/sys_master/productcontent/WW_5000X_RGB_QSG_WEB_AA.pdf | Corsair | 200, PDF (`%PDF-1.6`) | iCUE 5000X RGB quick start, © 2020 Corsair Memory, Inc., document 49-002185 AA. Family dimensions disagree with the product page on width. |
| https://www.corsair.com/us/en/explorer/diy-builder/cases/icue-5000x-rgb-mid-tower-atx-pc-smart-case-instruction-manual/ | Corsair | 200, HTML | Explorer page titled as the 5000X RGB instruction manual. Its HTML embeds the quick start PDF above. |
| https://www.nvidia.com/en-us/geforce/graphics-cards/30-series/rtx-3070-3070ti/ | NVIDIA | 200, HTML | RTX 3070 Ti and RTX 3070 family page. Reference-design specs vary by add-in-card manufacturer. |
| https://www.nvidia.com/content/geforce-gtx/GEFORCE_RTX_3070_Ti_USER_GUIDE_v01.pdf | NVIDIA | 200, PDF (`%PDF-1.7`) | PDF titled GeForce RTX 3070 Ti User Guide. Extracted text is regulatory, not a partner manual. |
| https://rog.asus.com/us/motherboards/rog-strix/rog-strix-b450-f-gaming-model/helpdesk_manual/ | ASUS / ROG | 200, HTML | GAMING manual index. Server-rendered manual list was empty on this fetch. |
| https://rog.asus.com/us/motherboards/rog-strix/rog-strix-b450-f-gaming-model/spec/ | ASUS / ROG | 200, HTML | GAMING spec page. ATX, four DDR4 sockets, 128 GB maximum, on that page. |
| https://dlcdnets.asus.com/pub/ASUS/mb/SocketAM4/ROG_STRIX_B450_F_GAMING/E14401_ROG_STRIX_B450-F_GAMING_UM_WEB.pdf | ASUSTeK | 200, PDF (`%PDF-1.7`) | English GAMING user manual, E14401, June 2018. Not GAMING II. |
| https://www.amd.com/en/products/processors/desktops/ryzen/5000-series/amd-ryzen-5-5600xt.html | AMD | 200, HTML | Product page for the name Ryzen 5 5600XT. Not a verified Windows inventory. |
| https://www.corsair.com/uk/en/explorer/diy-builder/memory/dram/ | Corsair | 200, HTML | Generic DRAM guide. Not a Vengeance kit manual. |
| https://www.tp-link.com/us/support/download/ | TP-Link | 200, HTML | Download center. Requires a model and hardware version. |
| https://www.tp-link.com/us/support/faq/2053/ | TP-Link | 200, HTML | How to find a TP-Link model number. Not a card manual. |
| https://lian-li.com/product/strimer-2-24pin/ | Lian Li | 200, HTML | Page title "Strimer Plus Series". One generation, not verified as installed. |
| https://lian-li.com/product/strimer-plus-v2/ | Lian Li | 200, HTML | Page title "Strimer Plus V2". A later generation, not verified as installed. |
| https://www.smashbros.com/en_US/fighter/37.html | Super Smash Bros. official site | 200, HTML | Character reference for fighter 37. Not a figure manual. |

Queue-only pages, also HTTP 200 on the same date, are listed in [unresolved-sku-queue.md](unresolved-sku-queue.md). They are not seed URLs, because each one is a different product or a catalog index rather than a manual for the reported part.
