/** Choices offered for describing a dataset (from the original ui.R). */

export interface OptionGroup {
  group: string;
  options: { value: string; label: string }[];
}

export const dataTypes = [
  'Wave height',
  'Windspeed',
  'Rainfall',
  'Snowfall',
  'Sunshine',
  'Temperature',
  'Force',
  'Power',
  'Energy',
];

/**
 * How often one observation was taken. Each `value` is a singular noun that
 * reads naturally in "in any one …" and, with an "s", in "once every 100 …s".
 */
export const timeframes: OptionGroup[] = [
  {
    group: 'Years',
    options: [
      { value: 'decade', label: 'Every decade (10 years)' },
      { value: 'two-year period', label: 'Every 2 years' },
      { value: 'year', label: 'Annually (1 year)' },
    ],
  },
  {
    group: 'Months',
    options: [
      { value: 'six-month period', label: 'Every 6 months' },
      { value: 'three-month period', label: 'Quarterly (3 months)' },
      { value: 'month', label: 'Monthly' },
    ],
  },
  {
    group: 'Weeks',
    options: [
      { value: 'three-week period', label: 'Every 3 weeks' },
      { value: 'fortnight', label: 'Fortnightly (2 weeks)' },
      { value: 'week', label: 'Weekly' },
    ],
  },
  {
    group: 'Days',
    options: [
      { value: 'two-day period', label: 'Every 2 days' },
      { value: 'day', label: 'Daily' },
    ],
  },
  {
    group: 'Hours, minutes, seconds',
    options: [
      { value: 'hour', label: 'Hourly' },
      { value: '30-minute period', label: 'Every 30 minutes' },
      { value: 'minute', label: 'Every minute' },
      { value: '30-second period', label: 'Every 30 seconds' },
      { value: 'second', label: 'Every second' },
    ],
  },
];

/** "year" → "years". Every timeframe above makes its plural by adding "s". */
export const plural = (timeframe: string) => `${timeframe}s`;

const units = (...pairs: [string, string][]) =>
  pairs.map(([value, label]) => ({ value, label }));

export const unitGroups: OptionGroup[] = [
  {
    group: 'Length (metric)',
    options: units(['km', 'Kilometres (km)'], ['m', 'Metres (m)'], ['cm', 'Centimetres (cm)'], ['mm', 'Millimetres (mm)']),
  },
  {
    group: 'Length (imperial)',
    options: units(['in', 'Inches (in)'], ['ft', 'Feet (ft)'], ['yd', 'Yards (yd)'], ['miles', 'Miles'], ['nmi', 'Nautical miles (nmi)']),
  },
  { group: 'Volume', options: units(['L', 'Litres (L)'], ['ml', 'Millilitres (ml)']) },
  {
    group: 'Speed',
    options: units(['m/s', 'Metres per second (m/s)'], ['mph', 'Miles per hour (mph)'], ['km/h', 'Kilometres per hour (km/h)']),
  },
  {
    group: 'Temperature',
    options: units(['°C', 'Celsius (°C)'], ['°F', 'Fahrenheit (°F)'], ['K', 'Kelvin (K)']),
  },
  {
    group: 'Weight and force',
    options: units(['mg', 'Milligrams (mg)'], ['g', 'Grams (g)'], ['kg', 'Kilograms (kg)'], ['tonnes', 'Metric tonnes'], ['tons', 'Tons (imperial)'], ['N', 'Newtons (N)']),
  },
  {
    group: 'Pressure',
    options: units(['Pa', 'Pascals (Pa)'], ['psi', 'Pounds per square inch (psi)'], ['bar', 'Bar'], ['mb', 'Millibars (mb)']),
  },
  {
    group: 'Time',
    options: units(['ms', 'Milliseconds (ms)'], ['s', 'Seconds (s)'], ['min', 'Minutes'], ['h', 'Hours (h)'], ['days', 'Days'], ['weeks', 'Weeks'], ['months', 'Months'], ['years', 'Years']),
  },
  { group: 'Frequency', options: units(['Hz', 'Hertz (Hz)']) },
  {
    group: 'Energy',
    options: units(['J', 'Joules (J)'], ['kJ', 'Kilojoules (kJ)'], ['MJ', 'Megajoules (MJ)'], ['cal', 'Calories (small, cal)'], ['kcal', 'Calories (food, kcal)'], ['BTU', 'British thermal units (BTU)']),
  },
  {
    group: 'Power and electricity',
    options: units(['W', 'Watts (W)'], ['kW', 'Kilowatts (kW)'], ['MW', 'Megawatts (MW)'], ['GW', 'Gigawatts (GW)'], ['V', 'Volts (V)'], ['mV', 'Millivolts (mV)'], ['A', 'Amps (A)'], ['mA', 'Milliamps (mA)'], ['Ω', 'Ohms (Ω)'], ['hp', 'Horsepower (hp)']),
  },
  { group: 'Torque', options: units(['lb-ft', 'Pound-feet (lb-ft)'], ['N·m', 'Newton-metres (N·m)']) },
];
