export interface GlobeCountryMetric {
  activeNodes: number;
  value: number;
}

const countryMetrics: Record<string, GlobeCountryMetric> = {
  AUS: { activeNodes: 74, value: 682 },
  BRA: { activeNodes: 91, value: 806 },
  CAN: { activeNodes: 83, value: 724 },
  CHN: { activeNodes: 128, value: 986 },
  DEU: { activeNodes: 88, value: 746 },
  FRA: { activeNodes: 76, value: 668 },
  GBR: { activeNodes: 82, value: 703 },
  IND: { activeNodes: 117, value: 914 },
  JPN: { activeNodes: 96, value: 842 },
  KOR: { activeNodes: 69, value: 618 },
  RUS: { activeNodes: 103, value: 791 },
  USA: { activeNodes: 136, value: 1024 },
  ZAF: { activeNodes: 61, value: 522 },
};

export function getGlobeCountryMetric(
  countryKey: string,
  countryName: string
): GlobeCountryMetric {
  const explicitMetric = countryMetrics[countryKey];
  if (explicitMetric) return explicitMetric;

  const seed = [...`${countryKey}-${countryName}`].reduce(
    (total, char) => (total * 31 + char.charCodeAt(0)) % 997,
    17
  );

  return {
    activeNodes: 36 + (seed % 72),
    value: 280 + ((seed * 19) % 620),
  };
}
