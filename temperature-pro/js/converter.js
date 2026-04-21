// -- Conversion constants --
const ABSOLUTE_ZERO_C = -273.15;

// -- Utility Functions (Pure Functions) --

const validateInput = (valueC) => {
  if (valueC === "" || isNaN(valueC)) return { valid: false, msg: 'Invalid number' };
  if (valueC < ABSOLUTE_ZERO_C) return { valid: false, msg: 'Below absolute zero' };
  return { valid: true };
};

// Internal Math normalizing to Celsius
const toCelsius = {
  C: (c) => parseFloat(c),
  F: (f) => (parseFloat(f) - 32) * 5/9,
  K: (k) => parseFloat(k) + ABSOLUTE_ZERO_C
};

// Output math transforming from Normalized Celsius
const fromCelsius = {
  C: (c) => c,
  F: (c) => (c * 9/5) + 32,
  K: (c) => c - ABSOLUTE_ZERO_C
};

// -- Main Export Function --

/**
 * Executes temperature conversion.
 * @param {string|number} value - The input value.
 * @param {string} fromUnit - 'C', 'F', or 'K'.
 * @param {string} toUnit - 'C', 'F', or 'K'.
 * @returns {object} {result, normalizedC, validation: {valid, msg}}
 */
export const performConversion = (value, fromUnit, toUnit) => {
  if (value === "") return { result: "--", validation: {valid: true} };

  const inputAsCelsius = toCelsius[fromUnit](value);
  const validation = validateInput(inputAsCelsius);

  if (!validation.valid) {
    return { result: "Error", validation };
  }

  const convertedValue = fromCelsius[toUnit](inputAsCelsius);
  
  // Clean decimal precision (maximum 2 decimal places, removing unnecessary zeros)
  const formattedResult = Number(convertedValue.toFixed(2)).toString();

  return {
    result: formattedResult,
    normalizedC: inputAsCelsius, // Essential for dynamic UI changes
    validation
  };
};

/**
 * Simple Geolocation detection.
 * US, Liberia, Myanmar are Fahrenheit legacy. Rest use Celsius.
 * @returns {Promise<string>} 'F' or 'C'
 */
export const detectDefaultUnit = async () => {
  try {
    // A11y & privacy-respecting check: only country code, no precise location
    const res = await fetch('https://ipapi.co/json/'); 
    const data = await res.json();
    return ['US', 'LR', 'MM'].includes(data.country_code) ? 'F' : 'C';
  } catch {
    console.log("Geo-detection failed. Falling back to C.");
    return 'C'; // Standard fallback
  }
};