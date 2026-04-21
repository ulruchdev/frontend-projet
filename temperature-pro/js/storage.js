const STORAGE_KEY = 'thermo_pro_history';
const MAX_HISTORY = 5;

// -- Exports --

export const saveConversion = (fromVal, fromUnit, toVal, toUnit) => {
  try {
    const history = getAllHistory();
    const entry = {
      id: Date.now(),
      from: `${fromVal}°${fromUnit}`,
      to: `${toVal}°${toUnit}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Add new entry to the start
    history.unshift(entry);

    // Trim to maximum length
    if (history.length > MAX_HISTORY) history.pop();

    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    return entry;
  } catch (e) {
    console.error("Error writing history to localStorage", e);
    return null;
  }
};

export const getAllHistory = () => {
  try {
    const history = localStorage.getItem(STORAGE_KEY);
    return history ? JSON.parse(history) : [];
  } catch {
    return [];
  }
};

export const clearAllHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
};