import { useEffect, useState } from "react";

const PREFIX = "codepen-clone-";

const useLocalStorage = (key, initialValue) => {
  const prefixedKey = PREFIX + key;

  const [value, setValue] = useState(() => {
    try {
      const jsonValue = localStorage.getItem(prefixedKey);
      if (jsonValue != null && jsonValue != "undefined") {
        return JSON.parse(jsonValue);
      }
    } catch {
      localStorage.removeItem(prefixedKey);
    }

    if (typeof initialValue === "function") {
      return initialValue();
    } else {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      if (value === undefined) {
        localStorage.removeItem(prefixedKey);
      } else {
        localStorage.setItem(prefixedKey, JSON.stringify(value));
      }
    } catch {
      // Ignore quota/storage errors (e.g., private browsing)
    }
  }, [prefixedKey, value]);

  return [value, setValue];
};

export default useLocalStorage;
