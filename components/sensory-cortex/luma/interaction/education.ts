/** Educational blurbs. They describe a part's role. They do not invent SKUs or installed measurements. */
export const PART_EDUCATION: Record<string, string> = {
  case: 'The case is the chassis. It holds the other parts and decides what is visible through the glass. A family envelope is not an installed measurement.',
  gpu: 'A graphics processor draws the displays and runs parallel work. The family name does not identify the board partner, cooler, or power connector.',
  board: 'The motherboard connects the processor, memory, storage, and expansion cards. GAMING and GAMING II are different boards until a revision is verified.',
  cpu: 'The processor executes the programs. Ryzen 5 5600X and 5600XT are distinct names; the installed Windows string is still unverified.',
  ram: 'Memory holds the data the processor is using. A reported total capacity does not prove module count, speed, slots, or whether the modules light up.',
  ssd: 'An SSD stores files in flash. Brand, interface, and mount stay unknown, so this exhibit shows a schematic rather than a seated drive.',
  hdd: 'A hard disk stores files on spinning platters. Brand, interface, and mount stay unknown, so this exhibit shows a schematic rather than a seated drive.',
  wifi: 'A PCIe wireless card adds Wi-Fi or Bluetooth. The download center needs a model and hardware revision before a manual can be chosen.',
  'rgb-cables': 'Lian Li Strimer family (generation unverified). A wide translucent ribbon of parallel lit strands carries power on one circuit and addressable light on another. Generation, connector count, and controller stay unverified.',
  lucas: 'Lucas is a personal keepsake in the case, not a computer component. The figure is an original placeholder, not a game model.',
  'front-fans': 'The historical exterior shows three stacked illuminated rings. Fan model and count beyond that observation stay unverified.',
  psu: 'The power supply converts wall power for the rest of the system. No brand or model was reported, so no manual is linked.',
  cooler: 'The cooler moves heat off the processor. No brand or model was reported, so the mesh is a labeled placeholder.',
};

export function educationForPart(catalogId: string, fallbackRole: string): string {
  return PART_EDUCATION[catalogId] ?? `${fallbackRole} remains documented only as far as the catalog evidence allows.`;
}
